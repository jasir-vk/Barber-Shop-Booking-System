-- STEP 3: Functions and triggers (run after step2)

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), 'customer');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Get available time slots
create or replace function get_available_slots(
  p_barber_id uuid,
  p_date date,
  p_duration_minutes int
) returns table(slot_start timestamptz, slot_end timestamptz) as $$
declare
  v_day_of_week int := extract(dow from p_date);
  v_schedule record;
  v_start timestamptz;
  v_end timestamptz;
  v_slot_start timestamptz;
  v_slot_end timestamptz;
begin
  select * into v_schedule from barber_schedules
  where barber_id = p_barber_id and day_of_week = v_day_of_week and is_available = true;

  if not found then return; end if;

  if exists (select 1 from schedule_overrides where barber_id = p_barber_id and date = p_date and is_available = false) then
    return;
  end if;

  v_start := p_date + v_schedule.start_time;
  v_end := p_date + v_schedule.end_time;
  v_slot_start := v_start;

  while v_slot_start + (p_duration_minutes || ' minutes')::interval <= v_end loop
    v_slot_end := v_slot_start + (p_duration_minutes || ' minutes')::interval;

    if not exists (
      select 1 from bookings
      where barber_id = p_barber_id
        and status not in ('cancelled', 'no_show')
        and tstzrange(starts_at, ends_at) && tstzrange(v_slot_start, v_slot_end)
    ) then
      slot_start := v_slot_start;
      slot_end := v_slot_end;
      return next;
    end if;

    v_slot_start := v_slot_start + interval '30 minutes';
  end loop;
end;
$$ language plpgsql;

-- Recalculate queue wait times
create or replace function recalculate_queue_wait()
returns trigger as $$
declare
  v_entry record;
  v_cumulative_wait int := 0;
begin
  for v_entry in
    select qe.id, coalesce(s.duration_minutes, 30) as duration
    from queue_entries qe
    left join services s on s.id = qe.service_id
    where qe.shop_id = coalesce(new.shop_id, old.shop_id)
      and qe.status = 'waiting'
    order by qe.position
  loop
    update queue_entries set estimated_wait_minutes = v_cumulative_wait where id = v_entry.id;
    v_cumulative_wait := v_cumulative_wait + v_entry.duration;
  end loop;
  return new;
end;
$$ language plpgsql;

drop trigger if exists on_queue_change on queue_entries;
create trigger on_queue_change
  after insert or update or delete on queue_entries
  for each row execute function recalculate_queue_wait();

-- Atomic swap execution
create or replace function execute_swap(p_swap_id uuid)
returns void as $$
declare
  v_swap record;
  v_booking_a record;
  v_booking_b record;
  v_temp_start timestamptz;
  v_temp_end timestamptz;
begin
  select * into v_swap from swap_requests where id = p_swap_id and status = 'pending' for update;
  if not found then raise exception 'Swap request not found or not pending'; end if;

  if now() > v_swap.expires_at then
    update swap_requests set status = 'expired' where id = p_swap_id;
    raise exception 'Swap request has expired';
  end if;

  select * into v_booking_a from bookings where id = v_swap.requester_booking_id and status = 'confirmed' for update;
  select * into v_booking_b from bookings where id = v_swap.target_booking_id and status = 'confirmed' for update;

  if v_booking_a is null or v_booking_b is null then
    raise exception 'One or both bookings are no longer confirmed';
  end if;

  v_temp_start := v_booking_a.starts_at;
  v_temp_end := v_booking_a.ends_at;

  update bookings set starts_at = v_booking_b.starts_at, ends_at = v_booking_b.ends_at, updated_at = now()
  where id = v_swap.requester_booking_id;

  update bookings set starts_at = v_temp_start, ends_at = v_temp_end, updated_at = now()
  where id = v_swap.target_booking_id;

  update swap_requests set status = 'accepted', updated_at = now() where id = p_swap_id;

  update swap_requests set status = 'expired', updated_at = now()
  where status = 'pending'
    and (requester_booking_id in (v_swap.requester_booking_id, v_swap.target_booking_id)
      or target_booking_id in (v_swap.requester_booking_id, v_swap.target_booking_id))
    and id != p_swap_id;
end;
$$ language plpgsql;
