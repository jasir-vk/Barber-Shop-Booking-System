-- STEP 1: Create all tables (run this first)

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('customer', 'barber')) default 'customer',
  full_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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
