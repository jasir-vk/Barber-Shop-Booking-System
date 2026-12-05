-- BarberBook — Issues Batch Migration (FUNC-006, FUNC-007, FUNC-008)
-- Run this in Supabase SQL Editor AFTER migration.sql / step1-3 files.
-- Adds: reviews, shop_barbers, notifications tables + supporting triggers.

-- ============================================
-- 1. REVIEWS TABLE (FUNC-006: Customer Rating System)
-- ============================================
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references bookings(id) on delete cascade,
  customer_id uuid not null references profiles(id) on delete cascade,
  shop_id uuid not null references shops(id) on delete cascade,
  barber_id uuid not null references profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_shop on reviews(shop_id);
create index if not exists idx_reviews_barber on reviews(barber_id);

alter table reviews enable row level security;
create policy "Public read" on reviews for select using (true);
create policy "Customer create own completed" on reviews for insert with check (
  customer_id = auth.uid()
  and exists (
    select 1 from bookings
    where id = booking_id and customer_id = auth.uid() and status = 'completed'
  )
);
create policy "Customer update own" on reviews for update using (customer_id = auth.uid());

-- ============================================
-- 2. SHOP_BARBERS TABLE (FUNC-007: Multiple Barbers Per Shop)
-- ============================================
create table if not exists shop_barbers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  barber_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'barber')) default 'barber',
  status text not null check (status in ('active', 'removed')) default 'active',
  created_at timestamptz not null default now(),
  unique(shop_id, barber_id)
);
create index if not exists idx_shop_barbers_shop on shop_barbers(shop_id) where status = 'active';
create index if not exists idx_shop_barbers_barber on shop_barbers(barber_id);

alter table shop_barbers enable row level security;
create policy "Public read active" on shop_barbers for select using (status = 'active');
create policy "Owner manage" on shop_barbers for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);

-- Auto-add shop owner as a shop_barbers row when a shop is created
create or replace function public.handle_new_shop()
returns trigger as $$
begin
  insert into public.shop_barbers (shop_id, barber_id, role, status)
  values (new.id, new.owner_id, 'owner', 'active')
  on conflict (shop_id, barber_id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_shop_created on shops;
create trigger on_shop_created
  after insert on shops
  for each row execute function public.handle_new_shop();

-- Backfill existing shops
insert into shop_barbers (shop_id, barber_id, role, status)
select id, owner_id, 'owner', 'active' from shops
on conflict (shop_id, barber_id) do nothing;

-- ============================================
-- 3. NOTIFICATIONS TABLE (FUNC-008: Notification System)
-- ============================================
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null check (type in (
    'booking_confirmed', 'booking_cancelled', 'booking_rescheduled',
    'swap_requested', 'swap_accepted', 'swap_declined'
  )),
  title text not null,
  message text not null,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on notifications(user_id, created_at desc);
create index if not exists idx_notifications_unread on notifications(user_id) where read = false;

alter table notifications enable row level security;
create policy "Own notifications" on notifications for select using (user_id = auth.uid());
create policy "Own notifications update" on notifications for update using (user_id = auth.uid());
create policy "Authenticated insert" on notifications for insert with check (auth.uid() is not null);

alter publication supabase_realtime add table notifications;
