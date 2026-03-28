-- STEP 2: Indexes and RLS policies (run after step1)

-- Indexes
create index if not exists idx_shops_city on shops(city);
create index if not exists idx_shops_owner on shops(owner_id);
create index if not exists idx_services_shop on services(shop_id);
create index if not exists idx_bookings_customer on bookings(customer_id);
create index if not exists idx_bookings_barber_date on bookings(barber_id, starts_at);
create index if not exists idx_bookings_shop_date on bookings(shop_id, starts_at);
create index if not exists idx_queue_shop_active on queue_entries(shop_id) where status in ('waiting', 'in_service');
create index if not exists idx_swap_requester on swap_requests(requester_id) where status = 'pending';
create index if not exists idx_swap_target on swap_requests(target_id) where status = 'pending';
create index if not exists idx_swap_shop on swap_requests(shop_id);

-- Bookings overlap constraint
alter table bookings add constraint no_overlap
  exclude using gist (
    barber_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status not in ('cancelled', 'no_show'));

-- RLS: profiles
alter table profiles enable row level security;
create policy "Public read" on profiles for select using (true);
create policy "Self update" on profiles for update using (auth.uid() = id);

-- RLS: shops
alter table shops enable row level security;
create policy "Public read active" on shops for select using (is_active = true);
create policy "Owner all" on shops for all using (owner_id = auth.uid());

-- RLS: services
alter table services enable row level security;
create policy "Public read" on services for select using (true);
create policy "Owner manage" on services for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);

-- RLS: barber_schedules
alter table barber_schedules enable row level security;
create policy "Public read" on barber_schedules for select using (true);
create policy "Owner manage" on barber_schedules for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);

-- RLS: schedule_overrides
alter table schedule_overrides enable row level security;
create policy "Public read" on schedule_overrides for select using (true);
create policy "Owner manage" on schedule_overrides for all using (barber_id = auth.uid());

-- RLS: bookings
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

-- RLS: payments
alter table payments enable row level security;
create policy "Customer own" on payments for select using (
  booking_id in (select id from bookings where customer_id = auth.uid())
);
create policy "Barber view" on payments for select using (
  booking_id in (select id from bookings where shop_id in (select id from shops where owner_id = auth.uid()))
);

-- RLS: queue_entries
alter table queue_entries enable row level security;
create policy "Public read" on queue_entries for select using (true);
create policy "Barber manage" on queue_entries for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);
create policy "Customer join" on queue_entries for insert with check (customer_id = auth.uid());

-- RLS: swap_requests
alter table swap_requests enable row level security;
create policy "Own swaps" on swap_requests for select using (
  requester_id = auth.uid() or target_id = auth.uid()
);
create policy "Create swap" on swap_requests for insert with check (requester_id = auth.uid());
create policy "Update swap" on swap_requests for update using (
  requester_id = auth.uid() or target_id = auth.uid()
);
