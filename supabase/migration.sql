-- BarberBook Full Migration
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- ============================================
-- 1. PROFILES TABLE
-- ============================================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('customer', 'barber')) default 'customer',
  full_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table profiles enable row level security;
create policy "Public read" on profiles for select using (true);
create policy "Self update" on profiles for update using (auth.uid() = id);

-- ============================================
-- 2. SHOPS TABLE
-- ============================================
create table if not exists shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  slug text unique not null,
  description text,
  address text not null,
  city text not null,
  phone text,
  image_url text,
  is_active boolean not null default true,
  queue_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_shops_city on shops(city);
create index if not exists idx_shops_owner on shops(owner_id);
alter table shops enable row level security;
create policy "Public read active" on shops for select using (is_active = true);
create policy "Owner all" on shops for all using (owner_id = auth.uid());

-- ============================================
-- 3. SERVICES TABLE
-- ============================================
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  name text not null,
  description text,
  duration_minutes int not null,
  price_cents int not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_services_shop on services(shop_id);
alter table services enable row level security;
create policy "Public read" on services for select using (true);
create policy "Owner manage" on services for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);

-- ============================================
-- 4. BARBER SCHEDULES TABLE
-- ============================================
create table if not exists barber_schedules (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  barber_id uuid not null references profiles(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_available boolean not null default true,
  unique(barber_id, day_of_week)
);
alter table barber_schedules enable row level security;
create policy "Public read" on barber_schedules for select using (true);
create policy "Owner manage" on barber_schedules for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);

-- ============================================
-- 5. SCHEDULE OVERRIDES TABLE
-- ============================================
create table if not exists schedule_overrides (
  id uuid primary key default gen_random_uuid(),
  barber_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  is_available boolean not null default false,
  start_time time,
  end_time time,
  reason text,
  unique(barber_id, date)
);
alter table schedule_overrides enable row level security;
create policy "Public read" on schedule_overrides for select using (true);
create policy "Owner manage" on schedule_overrides for all using (
  barber_id = auth.uid()
);

-- ============================================
-- 6. BOOKINGS TABLE
-- ============================================
create extension if not exists btree_gist;

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references profiles(id),
  shop_id uuid not null references shops(id),
  barber_id uuid not null references profiles(id),
  service_id uuid not null references services(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null check (status in (
    'pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'
  )) default 'pending',
  price_cents int not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table bookings add constraint no_overlap
  exclude using gist (
    barber_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status not in ('cancelled', 'no_show'));

create index if not exists idx_bookings_customer on bookings(customer_id);
create index if not exists idx_bookings_barber_date on bookings(barber_id, starts_at);
create index if not exists idx_bookings_shop_date on bookings(shop_id, starts_at);

alter table bookings enable row level security;
create policy "Customer own" on bookings for select using (customer_id = auth.uid());
create policy "Customer create" on bookings for insert with check (customer_id = auth.uid());
create policy "Customer cancel" on bookings for update using (customer_id = auth.uid() and status = 'pending');
create policy "Barber shop bookings" on bookings for select using (
  shop_id in (select id from shops where owner_id = auth.uid())
);
create policy "Barber manage" on bookings for update using (
  shop_id in (select id from shops where owner_id = auth.uid())
);

-- ============================================
-- 7. PAYMENTS TABLE
-- ============================================
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  stripe_payment_intent_id text unique not null,
  amount_cents int not null,
  currency text not null default 'usd',
  status text not null check (status in (
    'pending', 'succeeded', 'failed', 'refunded'
  )) default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table payments enable row level security;
create policy "Customer own" on payments for select using (
  booking_id in (select id from bookings where customer_id = auth.uid())
);
create policy "Barber view" on payments for select using (
  booking_id in (select id from bookings where shop_id in (select id from shops where owner_id = auth.uid()))
);

-- ============================================
-- 8. QUEUE ENTRIES TABLE
-- ============================================
create table if not exists queue_entries (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  customer_id uuid references profiles(id),
  customer_name text not null,
  service_id uuid references services(id),
  position int not null,
  status text not null check (status in (
    'waiting', 'in_service', 'completed', 'removed'
  )) default 'waiting',
  estimated_wait_minutes int,
  joined_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);
create index if not exists idx_queue_shop_active on queue_entries(shop_id) where status in ('waiting', 'in_service');

alter table queue_entries enable row level security;
create policy "Public read" on queue_entries for select using (true);
create policy "Barber manage" on queue_entries for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);
create policy "Customer join" on queue_entries for insert with check (customer_id = auth.uid());

-- ============================================
-- 9. SWAP REQUESTS TABLE
-- ============================================
create table if not exists swap_requests (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  requester_booking_id uuid not null references bookings(id) on delete cascade,
  target_booking_id uuid not null references bookings(id) on delete cascade,
  requester_id uuid not null references profiles(id),
  target_id uuid not null references profiles(id),
  status text not null check (status in (
    'pending', 'accepted', 'declined', 'expired', 'cancelled'
  )) default 'pending',
  message text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(requester_booking_id, target_booking_id)
);

create index if not exists idx_swap_requester on swap_requests(requester_id) where status = 'pending';
create index if not exists idx_swap_target on swap_requests(target_id) where status = 'pending';
create index if not exists idx_swap_shop on swap_requests(shop_id);

alter table swap_requests enable row level security;
create policy "Own swaps" on swap_requests for select using (
  requester_id = auth.uid() or target_id = auth.uid()
);
create policy "Create swap" on swap_requests for insert with check (
  requester_id = auth.uid()
);
create policy "Update swap" on swap_requests for update using (
  requester_id = auth.uid() or target_id = auth.uid()
);

-- ============================================
-- 10. FUNCTIONS & TRIGGERS
-- ============================================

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
