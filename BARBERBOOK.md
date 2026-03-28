# BarberBook — Complete Project Blueprint

> **Status:** Phase 1 (Foundation) COMPLETE | Phases 2-6 PENDING

---

## Context

Men waste significant time waiting in barber shops with no visibility into queue length or appointment availability. **BarberBook** solves this by letting customers discover shops, book appointments, view live queue status, and pay online — while barbers get a powerful dashboard to manage everything.

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 16.1.7 |
| Language | TypeScript (strict) | 5.x |
| UI | shadcn/ui v4 (base-ui) + Tailwind CSS v4 | Latest |
| Animations | Framer Motion | 12.x |
| State | Zustand | 5.x |
| Backend | Supabase (Postgres, Auth, Realtime, RLS) | 2.x |
| Payments | Stripe | 20.x |
| Forms | React Hook Form + Zod v4 | Latest |
| Icons | Lucide React | Latest |
| Deploy | Vercel + Supabase | Free tier |

> **Important:** shadcn/ui v4 uses `@base-ui/react`. No `asChild` prop — use `render` prop instead.
> Example: `<SheetTrigger render={<Button />}>content</SheetTrigger>`

---

## Complete File Structure

```
src/
├── middleware.ts                                    ✅ DONE
├── app/
│   ├── layout.tsx                                   ✅ DONE (root + providers)
│   ├── globals.css                                  ✅ DONE (full design system)
│   ├── not-found.tsx                                ✅ DONE
│   ├── (auth)/
│   │   ├── layout.tsx                               ✅ DONE (split-screen)
│   │   ├── login/page.tsx                           ✅ DONE
│   │   ├── register/page.tsx                        ✅ DONE
│   │   ├── register/barber/page.tsx                 ✅ DONE
│   │   └── callback/route.ts                        ✅ DONE
│   ├── (customer)/
│   │   ├── layout.tsx                               ✅ DONE (nav + mobile nav + footer)
│   │   ├── page.tsx                                 ⚠️  PLACEHOLDER (hardcoded shops)
│   │   ├── shops/[shopId]/page.tsx                  ⚠️  PLACEHOLDER
│   │   ├── shops/[shopId]/queue/page.tsx            ⚠️  PLACEHOLDER
│   │   ├── bookings/page.tsx                        ⚠️  PLACEHOLDER (empty state only)
│   │   ├── bookings/[bookingId]/page.tsx            ⚠️  PLACEHOLDER
│   │   └── profile/page.tsx                         ⚠️  PLACEHOLDER
│   ├── (barber)/
│   │   ├── layout.tsx                               ✅ DONE (sidebar + header)
│   │   ├── dashboard/page.tsx                       ⚠️  PLACEHOLDER (hardcoded stats)
│   │   ├── dashboard/appointments/page.tsx          ⚠️  PLACEHOLDER
│   │   ├── dashboard/services/page.tsx              ⚠️  PLACEHOLDER
│   │   ├── dashboard/schedule/page.tsx              ⚠️  PLACEHOLDER
│   │   ├── dashboard/queue/page.tsx                 ⚠️  PLACEHOLDER
│   │   └── dashboard/shop/page.tsx                  ⚠️  PLACEHOLDER
│   └── api/
│       ├── bookings/route.ts                        ❌ NOT CREATED
│       ├── bookings/[bookingId]/route.ts            ❌ NOT CREATED
│       ├── payments/create-intent/route.ts          ❌ NOT CREATED
│       ├── queue/[shopId]/route.ts                  ❌ NOT CREATED
│       └── webhooks/stripe/route.ts                 ❌ NOT CREATED
│
├── components/
│   ├── ui/ (20 shadcn components)                   ✅ ALL DONE
│   ├── layout/
│   │   ├── customer-nav.tsx                         ✅ DONE
│   │   ├── mobile-nav.tsx                           ✅ DONE
│   │   ├── barber-sidebar.tsx                       ✅ DONE
│   │   ├── barber-header.tsx                        ✅ DONE
│   │   ├── barber-mobile-menu.tsx                   ✅ DONE
│   │   ├── footer.tsx                               ✅ DONE
│   │   └── theme-toggle.tsx                         ✅ DONE
│   └── shared/
│       ├── page-header.tsx                          ✅ DONE
│       ├── empty-state.tsx                          ✅ DONE
│       ├── loading-skeleton.tsx                     ✅ DONE
│       ├── status-badge.tsx                         ✅ DONE
│       ├── confirm-dialog.tsx                       ✅ DONE
│       ├── error-boundary.tsx                       ✅ DONE
│       ├── star-rating.tsx                          ✅ DONE
│       └── animated-counter.tsx                     ✅ DONE
│
├── features/
│   ├── auth/                                        ✅ FULLY DONE
│   │   ├── components/ (login-form, register-form, barber-register-form, user-menu)
│   │   ├── actions/ (login, register, register-barber, logout)
│   │   ├── hooks/ (use-user)
│   │   └── validators/ (auth-schema)
│   ├── shops/                                       ❌ EMPTY FOLDERS
│   │   ├── components/                              → shop-card, shop-grid, shop-header, shop-search, shop-info, shop-form, barber-list
│   │   ├── hooks/                                   → use-shops, use-shop
│   │   ├── actions/                                 → shop-actions
│   │   └── types/                                   → shop.ts
│   ├── booking/                                     ❌ EMPTY FOLDERS
│   │   ├── components/                              → booking-wizard, step-indicator, service-picker, barber-picker, time-slot-picker, booking-summary, booking-card, booking-detail, booking-status-timeline
│   │   ├── hooks/                                   → use-available-slots, use-bookings
│   │   ├── stores/                                  → booking-store
│   │   ├── actions/                                 → create-booking, cancel-booking
│   │   └── validators/                              → booking-schema
│   ├── queue/                                       ❌ EMPTY FOLDERS
│   │   ├── components/                              → queue-status, queue-counter, queue-wait-time, queue-list, queue-join-button, queue-manager, queue-add-walkin, queue-badge
│   │   ├── hooks/                                   → use-realtime-queue
│   │   ├── stores/                                  → queue-store
│   │   └── types/                                   → queue.ts
│   ├── payments/                                    ❌ EMPTY FOLDERS
│   │   ├── components/                              → checkout-form, payment-status, price-display
│   │   ├── hooks/                                   → use-payment-intent
│   │   └── lib/                                     → stripe-helpers
│   └── dashboard/                                   ❌ EMPTY FOLDERS
│       ├── components/                              → stats-card, stats-grid, today-schedule, schedule-editor, schedule-day-row, service-form, service-list, appointment-table, appointment-actions
│       ├── hooks/                                   → use-dashboard-stats, use-services, use-schedule
│       ├── actions/                                 → service-actions, schedule-actions, appointment-actions
│       └── validators/                              → service-schema, schedule-schema
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts                                ✅ DONE
│   │   ├── server.ts                                ✅ DONE
│   │   └── admin.ts                                 ✅ DONE
│   ├── stripe/
│   │   ├── client.ts                                ✅ DONE
│   │   └── config.ts                                ✅ DONE
│   ├── utils.ts                                     ✅ DONE (shadcn cn helper)
│   └── utils/
│       ├── cn.ts                                    ✅ DONE
│       ├── format.ts                                ✅ DONE
│       └── constants.ts                             ✅ DONE
│
├── types/
│   ├── common.ts                                    ✅ DONE
│   └── database.ts                                  ✅ DONE
│
└── providers/
    ├── theme-provider.tsx                           ✅ DONE
    ├── supabase-provider.tsx                        ✅ DONE
    └── toast-provider.tsx                           ✅ DONE
```

---

## Database Schema (Supabase SQL)

> Run all SQL below in your Supabase SQL Editor in order.

### Table: `profiles`
```sql
create table profiles (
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
```

### Table: `shops`
```sql
create table shops (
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
create index idx_shops_city on shops(city);
create index idx_shops_owner on shops(owner_id);
alter table shops enable row level security;
create policy "Public read active" on shops for select using (is_active = true);
create policy "Owner all" on shops for all using (owner_id = auth.uid());
```

### Table: `services`
```sql
create table services (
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
create index idx_services_shop on services(shop_id);
alter table services enable row level security;
create policy "Public read" on services for select using (true);
create policy "Owner manage" on services for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);
```

### Table: `barber_schedules`
```sql
create table barber_schedules (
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
```

### Table: `schedule_overrides`
```sql
create table schedule_overrides (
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
  barber_id in (select p.id from profiles p join shops s on s.owner_id = p.id where s.owner_id = auth.uid())
);
```

### Table: `bookings`
```sql
create extension if not exists btree_gist;

create table bookings (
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

create index idx_bookings_customer on bookings(customer_id);
create index idx_bookings_barber_date on bookings(barber_id, starts_at);
create index idx_bookings_shop_date on bookings(shop_id, starts_at);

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
```

### Table: `payments`
```sql
create table payments (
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
```

### Table: `queue_entries`
```sql
create table queue_entries (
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
create index idx_queue_shop_active on queue_entries(shop_id) where status in ('waiting', 'in_service');

alter table queue_entries enable row level security;
create policy "Public read" on queue_entries for select using (true);
create policy "Barber manage" on queue_entries for all using (
  shop_id in (select id from shops where owner_id = auth.uid())
);
create policy "Customer join" on queue_entries for insert with check (customer_id = auth.uid());
```

### Table: `swap_requests`
```sql
create table swap_requests (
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
  expires_at timestamptz not null,        -- 15 min before the earlier slot
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(requester_booking_id, target_booking_id)
);

create index idx_swap_requester on swap_requests(requester_id) where status = 'pending';
create index idx_swap_target on swap_requests(target_id) where status = 'pending';
create index idx_swap_shop on swap_requests(shop_id);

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
```

### Database Functions & Triggers
```sql
-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), 'customer');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Get available time slots for a barber on a specific date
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

-- Auto-recalculate queue wait times when queue changes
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

create trigger on_queue_change
  after insert or update or delete on queue_entries
  for each row execute function recalculate_queue_wait();

-- Atomic swap: swap two bookings' times in a single transaction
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

  -- Expire all other pending swaps involving these bookings
  update swap_requests set status = 'expired', updated_at = now()
  where status = 'pending'
    and (requester_booking_id in (v_swap.requester_booking_id, v_swap.target_booking_id)
      or target_booking_id in (v_swap.requester_booking_id, v_swap.target_booking_id))
    and id != p_swap_id;
end;
$$ language plpgsql;

-- Auto-expire stale swap requests (run via pg_cron every minute)
-- select cron.schedule('expire-swaps', '* * * * *', $$
--   update swap_requests set status = 'expired', updated_at = now()
--   where status = 'pending' and expires_at < now();
-- $$);
```

### RLS Policies Summary
| Table | SELECT | INSERT | UPDATE | DELETE |
|-------|--------|--------|--------|--------|
| profiles | Anyone | Trigger only | Own profile | — |
| shops | Anyone (active) | Owner | Owner | Owner |
| services | Anyone | Shop owner | Shop owner | Shop owner |
| barber_schedules | Anyone | Shop owner | Shop owner | Shop owner |
| bookings | Own + shop owner | Customer | Customer (cancel) + shop owner | — |
| payments | Own + shop owner | System only | Webhook only | — |
| queue_entries | Anyone | Customer + shop owner | Shop owner | Shop owner |
| swap_requests | Own (requester or target) | Requester | Both parties | — |

---

## Phase 1: Foundation ✅ COMPLETE

**What was built:**
- Next.js 16 project with TypeScript, Tailwind v4, shadcn/ui v4
- Full design system (Royal Blue primary, Warm Amber accent, dark mode)
- 20 shadcn/ui components installed
- Supabase client/server/admin utilities
- Stripe client + config
- Auth feature: login, register (customer + barber), logout, user hook
- Middleware: role-based route protection
- Layouts: customer (nav + mobile nav + footer), barber (sidebar + header)
- 8 shared components: PageHeader, EmptyState, LoadingSkeleton, StatusBadge, ConfirmDialog, ErrorBoundary, StarRating, AnimatedCounter
- All route pages scaffolded (16 routes, build passes)
- Types: database models + common types
- Providers: theme, supabase, toast

---

## Phase 2: Supabase Setup + Shop Discovery + Dashboard

### 2.1 Supabase Project Setup
- [ ] Create Supabase project at supabase.com
- [ ] Copy URL + anon key + service role key to `.env.local`
- [ ] Run ALL SQL migrations above in Supabase SQL Editor
- [ ] Enable Realtime on `queue_entries` table
- [ ] Verify `handle_new_user` trigger works (register a test user)

### 2.2 Shop Feature — `features/shops/`

| File | Purpose |
|------|---------|
| `features/shops/components/shop-card.tsx` | Card for shop grid — image, name, address, queue badge, price range |
| `features/shops/components/shop-grid.tsx` | Responsive grid layout for shop cards |
| `features/shops/components/shop-header.tsx` | Shop detail hero — cover image, name, address, rating |
| `features/shops/components/shop-search.tsx` | Search bar + city filter dropdown |
| `features/shops/components/shop-info.tsx` | Address, phone, working hours display |
| `features/shops/components/shop-form.tsx` | Barber: edit shop profile form |
| `features/shops/components/barber-list.tsx` | List of barbers in a shop with avatars |
| `features/shops/hooks/use-shops.ts` | Fetch shops list with search/filter from Supabase |
| `features/shops/hooks/use-shop.ts` | Fetch single shop by ID with services + barbers |
| `features/shops/actions/shop-actions.ts` | Server actions: update shop profile, upload image |
| `features/shops/types/shop.ts` | ShopWithDetails, ShopFilterParams interfaces |

**Pages to update:**
- `app/(customer)/page.tsx` — Replace hardcoded shops with Supabase query + ShopGrid + ShopSearch
- `app/(customer)/shops/[shopId]/page.tsx` — Full shop detail with ShopHeader, services list, barber list, "Book Now" button

### 2.3 Dashboard Feature — `features/dashboard/`

| File | Purpose |
|------|---------|
| `features/dashboard/components/stats-card.tsx` | Single stat card (icon, value, label, trend) |
| `features/dashboard/components/stats-grid.tsx` | 4-column grid of stat cards |
| `features/dashboard/components/today-schedule.tsx` | Today's appointments as timeline |
| `features/dashboard/components/service-form.tsx` | Add/edit service modal (name, description, duration, price) |
| `features/dashboard/components/service-list.tsx` | List of services with edit/delete buttons |
| `features/dashboard/components/schedule-editor.tsx` | Weekly time grid — 7 days, start/end time pickers |
| `features/dashboard/components/schedule-day-row.tsx` | Single day row with toggle + time inputs |
| `features/dashboard/components/appointment-table.tsx` | Sortable appointments table with date filter |
| `features/dashboard/components/appointment-actions.tsx` | Status change buttons (confirm, complete, no-show) |
| `features/dashboard/hooks/use-dashboard-stats.ts` | Fetch today's bookings count, revenue, queue count |
| `features/dashboard/hooks/use-services.ts` | CRUD operations for services |
| `features/dashboard/hooks/use-schedule.ts` | CRUD for barber weekly schedule |
| `features/dashboard/actions/service-actions.ts` | Server actions: create/update/delete service |
| `features/dashboard/actions/schedule-actions.ts` | Server actions: update weekly schedule + overrides |
| `features/dashboard/actions/appointment-actions.ts` | Server actions: update booking status |
| `features/dashboard/validators/service-schema.ts` | Zod: name, duration_minutes, price_cents |
| `features/dashboard/validators/schedule-schema.ts` | Zod: day_of_week, start_time, end_time |

**Pages to update:**
- `app/(barber)/dashboard/page.tsx` — Real stats from Supabase + TodaySchedule
- `app/(barber)/dashboard/services/page.tsx` — ServiceList + ServiceForm modal
- `app/(barber)/dashboard/schedule/page.tsx` — ScheduleEditor with real data
- `app/(barber)/dashboard/shop/page.tsx` — ShopForm with Supabase data

---

## Phase 3: Booking System

### 3.1 Booking Feature — `features/booking/`

| File | Purpose |
|------|---------|
| `features/booking/stores/booking-store.ts` | Zustand store: step, selectedService, selectedBarber, selectedSlot, shopId |
| `features/booking/components/booking-wizard.tsx` | Container: AnimatePresence + step switcher |
| `features/booking/components/step-indicator.tsx` | 4-step progress bar with animated fill |
| `features/booking/components/service-picker.tsx` | Step 1: grid of service cards (name, price, duration) |
| `features/booking/components/barber-picker.tsx` | Step 2: barber cards (avatar, name, "Next Available" tag) |
| `features/booking/components/time-slot-picker.tsx` | Step 3: calendar + time grid (calls `get_available_slots`) |
| `features/booking/components/booking-summary.tsx` | Step 4: review card — service, barber, time, price + Pay button |
| `features/booking/components/booking-card.tsx` | Card in "My Bookings" list |
| `features/booking/components/booking-detail.tsx` | Full detail view with status timeline |
| `features/booking/components/booking-status-timeline.tsx` | Visual: pending → confirmed → in_progress → completed |
| `features/booking/hooks/use-available-slots.ts` | Calls `get_available_slots` RPC for barber + date |
| `features/booking/hooks/use-bookings.ts` | Fetch customer's bookings from Supabase |
| `features/booking/actions/create-booking.ts` | Server action: validate + insert booking + check conflicts |
| `features/booking/actions/cancel-booking.ts` | Server action: cancel booking + trigger refund |
| `features/booking/validators/booking-schema.ts` | Zod: service_id, barber_id, starts_at, ends_at, notes |

**API routes:**
- `app/api/bookings/route.ts` — POST: create booking (re-validates slot server-side)
- `app/api/bookings/[bookingId]/route.ts` — PATCH: cancel/update status

**Pages to update:**
- `app/(customer)/shops/[shopId]/page.tsx` — Add BookingWizard
- `app/(customer)/bookings/page.tsx` — Fetch and display BookingCards
- `app/(customer)/bookings/[bookingId]/page.tsx` — BookingDetail with cancel
- `app/(barber)/dashboard/appointments/page.tsx` — AppointmentTable with real data

### 3.2 Enhanced Queue Visibility (on shop detail page)

Before booking, customers see today's live schedule with status labels:

| File | Purpose |
|------|---------|
| `features/booking/components/slot-status-view.tsx` | Today's schedule with live Cutting/Waiting/Available labels |
| `features/booking/components/slot-status-row.tsx` | Single row: time, customer name, service, status label |
| `features/booking/components/queue-summary-bar.tsx` | "2 waiting • Est. wait ~25 min" summary bar |

**Slot Status Labels:**
| Booking Status | Display Label | Color |
|---------------|---------------|-------|
| `in_progress` | Cutting | Purple |
| `confirmed` (next in line) | Next Up | Blue |
| `confirmed` (waiting) | Waiting | Yellow |
| `confirmed` (future) | Booked | Gray |
| no booking | Available | Green |

### 3.3 Booking Swap Feature — `features/swap/`

Any user can request to swap their booking time with another user at the same shop, same day, same barber. Requests auto-expire 15 min before the earlier slot.

| File | Purpose |
|------|---------|
| `features/swap/components/swap-request-button.tsx` | "Request Swap" button on each booking slot |
| `features/swap/components/swap-request-dialog.tsx` | Modal: select your booking to offer, optional message |
| `features/swap/components/swap-notification.tsx` | Incoming swap request card (accept/decline) |
| `features/swap/components/swap-requests-list.tsx` | List of pending/sent swap requests |
| `features/swap/components/swap-status-badge.tsx` | Status badge for swap requests |
| `features/swap/hooks/use-swap-requests.ts` | Fetch incoming + outgoing swap requests |
| `features/swap/hooks/use-realtime-swaps.ts` | Supabase Realtime subscription for swap updates |
| `features/swap/actions/create-swap.ts` | Server action: validate + create swap request |
| `features/swap/actions/respond-swap.ts` | Server action: accept/decline (calls `execute_swap()`) |
| `features/swap/actions/cancel-swap.ts` | Server action: requester cancels their request |
| `features/swap/validators/swap-schema.ts` | Zod validation for swap requests |
| `features/swap/types/swap.ts` | SwapRequestWithDetails interface |

**API routes:**
- `app/api/swaps/route.ts` — POST: create swap request
- `app/api/swaps/[swapId]/route.ts` — PATCH: accept/decline/cancel

**Swap Rules:**
1. Both bookings must be same shop, same day, same barber
2. Both bookings must have status `confirmed`
3. Request expires 15 min before the earlier slot time
4. One active request per booking pair (unique constraint)
5. When accepted: `execute_swap()` atomically swaps both bookings' times
6. All other pending swaps involving those bookings auto-expire

### 3.4 Booking Wizard Flow
```
Step 1: Pick Service    → service-picker.tsx   → cards with name/price/duration
Step 2: Pick Barber     → barber-picker.tsx    → avatar + "Next Available" tag
Step 3: Pick Time       → time-slot-picker.tsx → calendar + available time grid
Step 4: Review & Pay    → booking-summary.tsx  → full review + Stripe payment
```

---

## Phase 4: Stripe Payments

### 4.1 Payment Feature — `features/payments/`

| File | Purpose |
|------|---------|
| `features/payments/components/checkout-form.tsx` | Stripe `<PaymentElement>` + submit button |
| `features/payments/components/payment-status.tsx` | Success/failure display after payment |
| `features/payments/components/price-display.tsx` | Formatted price component |
| `features/payments/hooks/use-payment-intent.ts` | Create PaymentIntent via API + manage loading state |
| `features/payments/lib/stripe-helpers.ts` | `calculateDeposit()`, webhook signature verification |

**API routes:**
- `app/api/payments/create-intent/route.ts` — POST: create Stripe PaymentIntent (deposit amount)
- `app/api/webhooks/stripe/route.ts` — POST: handle `payment_intent.succeeded`, update booking status

### 4.2 Payment Flow
```
1. Customer completes wizard steps 1-3 (service → barber → time)
2. Frontend → POST /api/payments/create-intent { bookingId, priceCents }
3. API → stripe.paymentIntents.create({ amount: deposit, metadata: { bookingId } })
4. API → returns clientSecret
5. Frontend → renders <PaymentElement>, customer pays
6. Stripe → webhook → /api/webhooks/stripe
7. Webhook → verifies signature → updates payments.status + bookings.status = 'confirmed'
8. pg_cron → cleans up pending bookings > 15 min old where payment never succeeded
```

---

## Phase 5: Live Queue System

### 5.1 Queue Feature — `features/queue/`

| File | Purpose |
|------|---------|
| `features/queue/stores/queue-store.ts` | Zustand: entries[], waitingCount, estimatedWait |
| `features/queue/hooks/use-realtime-queue.ts` | Supabase Realtime subscription on queue_entries |
| `features/queue/components/queue-status.tsx` | Customer: full queue page content |
| `features/queue/components/queue-counter.tsx` | Big animated "3 people ahead of you" |
| `features/queue/components/queue-wait-time.tsx` | Estimated wait with live countdown |
| `features/queue/components/queue-list.tsx` | Animated, real-time reordering list |
| `features/queue/components/queue-join-button.tsx` | Floating "Join Queue" CTA with pulse animation |
| `features/queue/components/queue-manager.tsx` | Barber: full queue management panel |
| `features/queue/components/queue-add-walkin.tsx` | Barber: add walk-in customer form |
| `features/queue/components/queue-badge.tsx` | Small badge for shop cards showing queue count |
| `features/queue/types/queue.ts` | QueueEntry, QueueState interfaces |

**API route:**
- `app/api/queue/[shopId]/route.ts` — POST: join queue / PATCH: update entry

### 5.2 Real-time Architecture
```
Supabase Realtime subscription:
  channel = supabase.channel(`queue:${shopId}`)
    .on('postgres_changes', { event: '*', table: 'queue_entries', filter: `shop_id=eq.${shopId}` })
    .subscribe()

On INSERT/UPDATE/DELETE → update Zustand queue-store
Postgres trigger recalculate_queue_wait() fires → updates estimated_wait_minutes
Updated rows → more Realtime events → all subscribers see new wait times
```

**Pages to update:**
- `app/(customer)/shops/[shopId]/queue/page.tsx` — QueueStatus + QueueJoinButton
- `app/(barber)/dashboard/queue/page.tsx` — QueueManager + QueueAddWalkin
- `app/(customer)/page.tsx` — Add QueueBadge to shop cards

---

## Phase 6: Polish & Production-Ready

### 6.1 UI Polish
- [ ] Framer Motion page transitions (AnimatePresence on route changes)
- [ ] Micro-animations: button hover scale, card hover lift, list reorder
- [ ] Skeleton loaders on every async page (use existing LoadingSkeleton)
- [ ] Empty states with illustrations on all list pages
- [ ] Error boundaries wrapping all feature sections

### 6.2 Mobile Experience
- [ ] Audit all customer flows at 375px viewport width
- [ ] Verify touch targets min 44px
- [ ] Test bottom sheet navigation works smoothly
- [ ] Add swipe-to-cancel on booking cards
- [ ] Pull-to-refresh on queue page

### 6.3 SEO & Performance
- [ ] Dynamic metadata per shop page (title, description, OG image)
- [ ] Lazy-load images with blur placeholders (`next/image`)
- [ ] Code splitting: dynamic imports for heavy components (calendar, charts)
- [ ] Rate limiting on booking creation API route

### 6.4 Customer Profile
- [ ] Profile page: edit name, phone, avatar
- [ ] Upload avatar to Supabase Storage
- [ ] View booking history

### 6.5 Final Pages
- [ ] Custom 404 page (already done ✅)
- [ ] Loading.tsx files for route-level suspense boundaries

---

## Design System Reference

### Colors (oklch)
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| Primary | `oklch(0.55 0.2 260)` | `oklch(0.65 0.2 260)` | Buttons, links, active states |
| Secondary | `oklch(0.72 0.17 55)` | `oklch(0.72 0.17 55)` | Accent CTAs, highlights |
| Background | `oklch(0.99 0.002 240)` | `oklch(0.13 0.02 260)` | Page background |
| Card | `oklch(1 0 0)` | `oklch(0.17 0.02 260)` | Card surfaces |
| Success | `oklch(0.55 0.17 155)` | `oklch(0.6 0.17 155)` | Confirmed, completed |
| Warning | `oklch(0.75 0.17 70)` | `oklch(0.75 0.17 70)` | Pending, waiting |
| Destructive | `oklch(0.58 0.22 25)` | `oklch(0.65 0.2 25)` | Cancelled, errors |

### Custom CSS Classes
| Class | Effect |
|-------|--------|
| `.glass-card` | Frosted glass card — `bg-white/80 backdrop-blur-sm border shadow-sm` |
| `.gradient-primary` | Primary gradient background |
| `.gradient-hero` | Hero section gradient (primary/10 → background → secondary/10) |
| `.text-gradient` | Gradient text (primary → secondary) |
| `.animate-pulse-slow` | 3s pulse animation (queue join button) |
| `.animate-float` | Floating up/down effect |
| `.animate-shimmer` | Shimmer loading effect |

### Typography
| Element | Size | Weight | Font |
|---------|------|--------|------|
| H1 | text-3xl (30px) | Semibold 600 | Inter |
| H2 | text-2xl (24px) | Semibold 600 | Inter |
| H3 | text-lg (18px) | Semibold 600 | Inter |
| Body | text-sm (14px) | Regular 400 | System |
| Label | text-sm (14px) | Medium 500 | System |
| Caption | text-xs (12px) | Regular 400 | System |

### Spacing & Radius
| Token | Value |
|-------|-------|
| Border radius | 0.75rem (12px) |
| Card padding | 1.5rem (24px) |
| Section gap | 2rem (32px) |
| Page padding | 1rem mobile / 2rem desktop |

### Shadows
| Level | Value |
|-------|-------|
| sm | `0 1px 2px 0 rgb(0 0 0 / 0.05)` |
| md | `0 4px 6px -1px rgb(0 0 0 / 0.1)` |
| lg | `0 10px 15px -3px rgb(0 0 0 / 0.1)` |
| glass | `0 8px 32px 0 rgb(31 38 135 / 0.15)` |

---

## Architecture Decisions

| Decision | Why |
|----------|-----|
| Feature-based folders | Find, add, or delete features without touching unrelated code |
| Server Actions over API routes | Type-safe form submissions, no fetch boilerplate |
| API routes only for webhooks | Stripe webhooks need raw body access, not server actions |
| Zustand stores colocated | State lives near the UI that uses it |
| Postgres EXCLUDE constraint | Atomic double-booking prevention, no race conditions |
| RLS on every table | Security at database level, not just middleware |
| Zod schemas shared | Single source of truth for form + server validation |
| shadcn/ui primitives | Copy-paste components we fully own and customize |

---

## Verification Checklist

| Test | How to verify |
|------|--------------|
| Auth | Register customer + barber → verify role redirects + middleware blocks |
| Dark Mode | Toggle → all pages look correct in both themes |
| Shop CRUD | Barber creates shop → customer sees it on home page with search |
| Services | Barber adds services → appears on shop detail page |
| Schedule | Barber sets weekly hours → slots available in booking wizard |
| Booking | Customer completes 4-step wizard → DB constraint blocks double-booking |
| Payment | Stripe test card 4242... → webhook confirms booking → shows in "My Bookings" |
| Queue | Two browsers — barber manages queue → customer sees real-time updates |
| Mobile | All customer flows at 375px → bottom nav, touch targets, sheets |
| Errors | Skeletons during fetch, empty states when no data, error boundary on crash |
