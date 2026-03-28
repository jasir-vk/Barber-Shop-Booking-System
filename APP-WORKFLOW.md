# BarberBook — App Workflow & User Journeys

> Complete step-by-step guide showing how every feature works from the user's perspective.

---

## Table of Contents

1. [App Overview](#app-overview)
2. [User Roles](#user-roles)
3. [Customer Journey](#customer-journey)
4. [Barber Journey](#barber-journey)
5. [Live Slot Visibility](#live-slot-visibility)
6. [Booking Swap Feature](#booking-swap-feature)
7. [Booking Lifecycle](#booking-lifecycle)
8. [Queue Lifecycle](#queue-lifecycle)
9. [Payment Lifecycle](#payment-lifecycle)
10. [Swap Request Lifecycle](#swap-request-lifecycle)
8. [Complete Flow Diagram](#complete-flow-diagram)

---

## App Overview

**BarberBook** is a barber shop booking platform that connects customers with barbers. It solves one problem: **wasting time waiting at barber shops.**

Customers can:
- Discover barber shops near them
- Book appointments at specific times
- See live queue status before visiting
- Pay deposits online
- Track their booking status

Barbers can:
- Set up their shop profile online
- Define services with prices and durations
- Manage their weekly schedule
- Accept and manage bookings
- Run a live walk-in queue

---

## User Roles

```
┌─────────────────────────────────────────────────────────┐
│                      BarberBook                         │
│                                                         │
│   ┌─────────────┐                 ┌─────────────┐      │
│   │  CUSTOMER   │                 │   BARBER     │      │
│   │             │                 │              │      │
│   │ • Browse    │                 │ • Dashboard  │      │
│   │ • Book      │   ◄──────►     │ • Services   │      │
│   │ • Pay       │   Booking      │ • Schedule   │      │
│   │ • Queue     │   System       │ • Queue      │      │
│   │ • Track     │                 │ • Manage     │      │
│   └─────────────┘                 └─────────────┘      │
└─────────────────────────────────────────────────────────┘
```

| Role | Access | Home Route |
|------|--------|------------|
| Customer | Browse shops, book, pay, view queue, manage bookings | `/` (home) |
| Barber | Dashboard, manage services/schedule/appointments/queue/shop | `/dashboard` |

---

## Customer Journey

### 1. Registration & Login

```
┌──────────┐     ┌───────────┐     ┌──────────┐     ┌──────────┐
│  Visit    │────►│  /login   │────►│  Enter   │────►│ Redirect │
│  App      │     │  page     │     │  Email + │     │  to /    │
│           │     │           │     │  Password│     │  (home)  │
└──────────┘     └─────┬─────┘     └──────────┘     └──────────┘
                       │
                       │ No account?
                       ▼
                 ┌───────────┐     ┌──────────┐     ┌──────────┐
                 │ /register │────►│  Enter   │────►│ Account  │
                 │  page     │     │  Name +  │     │ Created  │
                 │           │     │  Email + │     │ Go Login │
                 └───────────┘     │  Password│     └──────────┘
                                   └──────────┘
```

**`/login` — What the customer sees:**
- Split-screen layout: BarberBook branding on left, form on right
- Email + password fields with validation
- "Don't have an account? Sign up" link → `/register`
- On success: redirects to `/` (home page)

**`/register` — What the customer sees:**
- Full name, email, password, confirm password fields
- Zod validation (min 6 chars password, email format, passwords match)
- "Are you a barber? Register as barber" link → `/register/barber`
- On success: redirects to `/login` with success message

---

### 2. Discover Shops (Home Page)

```
┌─────────────────────────────────────────────────────┐
│  /  (Home Page)                                     │
│                                                     │
│  ┌───────────────────────────────────────────────┐  │
│  │         Hero Section                          │  │
│  │   "Book Your Barber, Skip the Wait"           │  │
│  │   [ Search by shop name or city...  ] [Search]│  │
│  └───────────────────────────────────────────────┘  │
│                                                     │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
│  │ Book    │  │ Live    │  │ Top     │            │
│  │Instantly│  │ Queue   │  │ Barbers │            │
│  └─────────┘  └─────────┘  └─────────┘            │
│                                                     │
│  Popular Shops                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Shop 1   │ │ Shop 2   │ │ Shop 3   │           │
│  │ [image]  │ │ [image]  │ │ [image]  │           │
│  │ Name     │ │ Name     │ │ Name     │           │
│  │ Address  │ │ Address  │ │ Address  │           │
│  │ 3 in Q   │ │ From $20 │ │ Book Now │           │
│  └──────────┘ └──────────┘ └──────────┘           │
└─────────────────────────────────────────────────────┘
```

**What the customer can do:**
1. **Search** — Type shop name or city in the search bar → filters shop grid
2. **Browse** — Scroll through shop cards showing:
   - Shop image (or gradient placeholder)
   - Shop name
   - Address + city
   - Queue badge ("3 in queue") if people are waiting
   - Starting price ("From $20")
   - "Book Now →" link
3. **Click a shop** → navigates to `/shops/[shopId]`

---

### 3. View Shop Details

```
┌──────────────────────────────────────────────────────┐
│  /shops/[shopId]                                     │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │  [Shop Cover Image / Gradient]                 │  │
│  │                                                │  │
│  │  Classic Cuts Barbershop                       │  │
│  │  📍 123 Main St, New York                      │  │
│  │  📞 +1 234 567 8900                            │  │
│  │  ⭐⭐⭐⭐☆ (4.2)                                │  │
│  │                                [View Queue]    │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  Services                                            │
│  ┌────────────────┐ ┌────────────────┐              │
│  │ ✂️ Haircut      │ │ 🪒 Beard Trim  │              │
│  │ 30 min • $25   │ │ 20 min • $15   │              │
│  └────────────────┘ └────────────────┘              │
│                                                      │
│  Barbers                                             │
│  ┌─────┐ ┌─────┐                                    │
│  │ 👤  │ │ 👤  │                                    │
│  │John │ │Mike │                                    │
│  └─────┘ └─────┘                                    │
│                                                      │
│  [        Book Appointment        ]  ← Big CTA      │
└──────────────────────────────────────────────────────┘
```

**What the customer sees:**
- **Shop header** — cover image, name, address, phone, rating
- **Services list** — all services with name, duration, and price
- **Barbers list** — barbers working at this shop with avatars
- **"View Queue" button** → navigates to `/shops/[shopId]/queue`
- **"Book Appointment" button** → opens the booking wizard

---

### 4. Book Appointment (4-Step Wizard)

This is the core customer flow. A single-page wizard with 4 animated steps.

```
Step 1          Step 2          Step 3          Step 4
Pick Service    Pick Barber     Pick Time       Review & Pay
━━━━●━━━━━━━━━━━○━━━━━━━━━━━━━○━━━━━━━━━━━━━○━━━━━━━━

    │               │               │               │
    ▼               ▼               ▼               ▼

┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│ Service  │  │ Barber   │  │ Calendar │  │ Summary  │
│ Cards    │  │ Cards    │  │ + Time   │  │ Card     │
│          │  │          │  │ Grid     │  │          │
│ ✂️ Haircut│  │ 👤 John  │  │ Mar 20   │  │ Service: │
│ 30m • $25│  │ Available│  │          │  │ Haircut  │
│          │  │          │  │ 9:00 AM  │  │ Barber:  │
│ 🪒 Beard │  │ 👤 Mike  │  │ 9:30 AM  │  │ John     │
│ 20m • $15│  │ Available│  │ 10:00 AM │  │ Time:    │
│          │  │          │  │ 10:30 AM │  │ Mar 20,  │
│ [Select] │  │ [Select] │  │ [Select] │  │ 9:30 AM  │
└──────────┘  └──────────┘  └──────────┘  │ Price:   │
                                           │ $25      │
                                           │ Deposit: │
                                           │ $12.50   │
                                           │          │
                                           │ [Pay Now]│
                                           └──────────┘
```

#### Step 1: Pick a Service
**What the customer sees:**
- Grid of service cards from this shop
- Each card shows: service name, duration (e.g., "30 min"), price (e.g., "$25")
- Customer taps a card to select it → card highlights with primary color
- "Next" button becomes active → slides to Step 2

#### Step 2: Pick a Barber
**What the customer sees:**
- Grid of barber cards
- Each card shows: avatar, name, "Next Available: 9:30 AM" tag
- Customer taps to select → slides to Step 3

#### Step 3: Pick Date & Time
**What the customer sees:**
- Calendar widget to pick a date (today + next 14 days)
- Time slot grid below showing available 30-min blocks
- Available slots are highlighted, booked slots are grayed out
- Slots come from `get_available_slots()` database function (schedule minus existing bookings)
- Customer picks a date → picks a time → slides to Step 4

#### Step 4: Review & Pay
**What the customer sees:**
- Summary card showing all selections: service, barber, date, time, total price
- Deposit amount (50% of total, minimum $5)
- Stripe payment form (card number, expiry, CVC)
- "Pay $12.50 Deposit" button
- On payment success → booking confirmed → redirect to `/bookings`
- On failure → error message, try again

---

### 5. My Bookings

```
┌──────────────────────────────────────────────────────┐
│  /bookings                                           │
│                                                      │
│  My Bookings                                         │
│  View and manage your appointments                   │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │ ✂️ Haircut at Classic Cuts                      │  │
│  │ 👤 John • Mar 20, 2026 at 9:30 AM             │  │
│  │ [Confirmed] ✅                                  │  │
│  │                               [View Details]   │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │ 🪒 Beard Trim at The Gentleman's Den           │  │
│  │ 👤 Mike • Mar 22, 2026 at 2:00 PM             │  │
│  │ [Pending] ⏳                                    │  │
│  │                    [Cancel]    [View Details]   │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

**What the customer sees:**
- List of all their bookings (newest first)
- Each booking card shows: service name, shop name, barber, date/time, status badge
- **Status badges:** Pending (yellow), Confirmed (blue), In Progress (purple), Completed (green), Cancelled (red)
- **Cancel button** — only visible on "pending" bookings → opens confirmation dialog
- **View Details** → navigates to `/bookings/[bookingId]`

**`/bookings/[bookingId]` — Booking Detail:**
- Full booking info: service, barber, shop, date, time, price
- Status timeline: Pending → Confirmed → In Progress → Completed
- Payment info: deposit amount, payment status
- Cancel button (if still cancellable)
- On cancel: triggers Stripe refund → status changes to "cancelled"

---

### 6. Live Queue

```
┌──────────────────────────────────────────────────────┐
│  /shops/[shopId]/queue                               │
│                                                      │
│  Classic Cuts Barbershop                             │
│  Live Queue                                          │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │                                                │  │
│  │              ╔═══════════╗                     │  │
│  │              ║     3     ║                     │  │
│  │              ║  people   ║                     │  │
│  │              ║  ahead    ║                     │  │
│  │              ╚═══════════╝                     │  │
│  │                                                │  │
│  │         Estimated wait: ~45 min                │  │
│  │                                                │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  Queue                                               │
│  ┌────┬──────────┬───────────┬────────────────┐     │
│  │ #  │ Name     │ Service   │ Status         │     │
│  ├────┼──────────┼───────────┼────────────────┤     │
│  │ 1  │ Ahmed    │ Haircut   │ 🔵 In Service  │     │
│  │ 2  │ Carlos   │ Beard     │ ⏳ Waiting     │     │
│  │ 3  │ David    │ Haircut   │ ⏳ Waiting     │     │
│  │ 4  │ You      │ —         │ ⏳ Waiting     │     │
│  └────┴──────────┴───────────┴────────────────┘     │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │         [ Join Queue ]  (pulse animation)      │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

**What the customer sees:**
- **Big animated counter** — "3 people ahead of you" (updates in real-time)
- **Estimated wait time** — calculated from service durations of people ahead
- **Queue list** — names, services, and status of each person in line
- **"Join Queue" button** — floating CTA with pulse animation
- **Real-time updates** — list reorders automatically when barber serves next customer

**How real-time works (behind the scenes):**
1. Customer opens the queue page
2. App subscribes to Supabase Realtime on `queue_entries` table
3. When barber marks someone "in service" or "completed" → all connected customers see the update instantly
4. Wait time recalculates automatically via database trigger

---

### 7. Profile Management

```
┌──────────────────────────────────────────────────────┐
│  /profile                                            │
│                                                      │
│  Profile                                             │
│  Manage your account settings                        │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │  [Avatar]                                      │  │
│  │                                                │  │
│  │  Full Name:  [ John Doe          ]             │  │
│  │  Phone:      [ +1 234 567 8900   ]             │  │
│  │  Email:      john@example.com (read-only)      │  │
│  │                                                │  │
│  │  [Save Changes]                                │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  [Log Out]                                           │
└──────────────────────────────────────────────────────┘
```

**What the customer can do:**
- Update full name and phone number
- Upload/change avatar image
- View email (read-only, set during registration)
- Log out → redirects to `/login`

---

## Barber Journey

### 1. Registration & Shop Setup

```
┌──────────┐     ┌───────────────┐     ┌──────────────┐     ┌────────────┐
│  Visit   │────►│ /register/    │────►│ Fill form:   │────►│  Account + │
│  App     │     │ barber        │     │              │     │  Shop      │
│          │     │               │     │ • Name       │     │  Created!  │
└──────────┘     └───────────────┘     │ • Email      │     │            │
                                       │ • Password   │     │  Go Login  │
                                       │ ────────     │     │  → /login  │
                                       │ • Shop Name  │     └────────────┘
                                       │ • Address    │
                                       │ • City       │
                                       │ • Phone      │
                                       └──────────────┘
```

**What happens on registration:**
1. User fills in personal info (name, email, password)
2. User fills in shop info (shop name, address, city, phone)
3. System creates:
   - Auth account
   - Profile with `role = 'barber'`
   - Shop record linked to this barber
4. Barber logs in → automatically redirected to `/dashboard`

---

### 2. Dashboard Overview

```
┌──────────────────────────────────────────────────────────────┐
│  ┌──────────┐  Dashboard                                    │
│  │ Overview │  Welcome back! Here's your overview.          │
│  │ Appts    │                                               │
│  │ Services │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│  │ Schedule │  │ Today's  │ │ Revenue  │ │ Queue    │ │ Total   │
│  │ Queue    │  │ Bookings │ │          │ │          │ │ Bookings│
│  │ Shop     │  │          │ │          │ │          │ │         │
│  │          │  │    5     │ │  $340    │ │    2     │ │   127   │
│  │          │  │ appts    │ │ this mo  │ │ waiting  │ │ all time│
│  │          │  └──────────┘ └──────────┘ └──────────┘ └──────────┘
│  │          │                                               │
│  │          │  Today's Schedule                              │
│  │          │  ┌──────────────────────────────────────────┐  │
│  │          │  │ 9:00  │ Ahmed   │ Haircut  │ Confirmed  │  │
│  │          │  │ 9:30  │ Carlos  │ Beard    │ Confirmed  │  │
│  │          │  │ 10:00 │ David   │ Haircut  │ Pending    │  │
│  │          │  │ 10:30 │ (free)  │          │            │  │
│  │          │  │ 11:00 │ Emma    │ Full Svc │ Confirmed  │  │
│  │          │  └──────────────────────────────────────────┘  │
│  └──────────┘                                               │
└──────────────────────────────────────────────────────────────┘
```

**What the barber sees:**
- **Sidebar** (desktop) or **bottom tabs** (mobile) with navigation
- **4 stat cards:** today's bookings, monthly revenue, queue count, total bookings
- **Today's schedule** — timeline of today's appointments with status

---

### 3. Manage Services

```
┌──────────────────────────────────────────────────────┐
│  Services                          [+ Add Service]   │
│  Manage the services you offer                       │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │ ✂️ Haircut                                      │  │
│  │ Classic men's haircut                           │  │
│  │ 30 min • $25.00                                │  │
│  │                          [Edit]  [Delete]      │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │ 🪒 Beard Trim                                   │  │
│  │ Shape and trim beard                            │  │
│  │ 20 min • $15.00                                │  │
│  │                          [Edit]  [Delete]      │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  │
│  │ Add Service Modal:                             │  │
│  │  Name:     [ Haircut               ]           │  │
│  │  Describe: [ Classic men's haircut  ]          │  │
│  │  Duration: [ 30 ] minutes                      │  │
│  │  Price:    [ 25.00 ]                           │  │
│  │                      [Cancel]  [Save]          │  │
│  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘  │
└──────────────────────────────────────────────────────┘
```

**What the barber can do:**
- **View** all services in a list with name, description, duration, price
- **Add** — click "+ Add Service" → modal form opens
- **Edit** — click "Edit" on any service → same modal pre-filled
- **Delete** — click "Delete" → confirmation dialog → removes service
- Services appear on the shop detail page for customers to see

---

### 4. Manage Schedule

```
┌──────────────────────────────────────────────────────┐
│  Schedule                                            │
│  Set your weekly availability                        │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │ Weekly Hours                                   │  │
│  │                                                │  │
│  │  Sunday     [OFF]                              │  │
│  │  Monday     [ON ]  09:00 AM ─ 05:00 PM        │  │
│  │  Tuesday    [ON ]  09:00 AM ─ 05:00 PM        │  │
│  │  Wednesday  [ON ]  09:00 AM ─ 05:00 PM        │  │
│  │  Thursday   [ON ]  09:00 AM ─ 07:00 PM        │  │
│  │  Friday     [ON ]  09:00 AM ─ 07:00 PM        │  │
│  │  Saturday   [ON ]  08:00 AM ─ 04:00 PM        │  │
│  │                                                │  │
│  │  [Save Schedule]                               │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  Schedule Overrides                                  │
│  ┌────────────────────────────────────────────────┐  │
│  │  Mar 25 — Day Off (Holiday)                    │  │
│  │  Apr 1  — Special Hours: 10:00 AM - 2:00 PM   │  │
│  │                              [+ Add Override]  │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

**What the barber can do:**
- **Toggle days** ON/OFF — switch to mark a day as working or not
- **Set hours** — pick start time and end time for each working day
- **Add overrides** — mark specific dates as day-off or special hours (holidays, sick days)
- Schedule determines which time slots customers see in the booking wizard

---

### 5. Manage Appointments

```
┌──────────────────────────────────────────────────────┐
│  Appointments                                        │
│  Manage all your appointments                        │
│                                                      │
│  [Date Filter: Today ▼]  [Status: All ▼]            │
│                                                      │
│  ┌──────┬──────────┬──────────┬─────────┬─────────┐ │
│  │ Time │ Customer │ Service  │ Status  │ Actions │ │
│  ├──────┼──────────┼──────────┼─────────┼─────────┤ │
│  │ 9:00 │ Ahmed    │ Haircut  │Confirmed│ [Start] │ │
│  │ 9:30 │ Carlos   │ Beard    │Confirmed│ [Start] │ │
│  │10:00 │ David    │ Haircut  │ Pending │[Confirm]│ │
│  │11:00 │ Emma     │ Full Svc │Confirmed│ [Start] │ │
│  │ 2:00 │ Frank    │ Haircut  │ Pending │[Confirm]│ │
│  └──────┴──────────┴──────────┴─────────┴─────────┘ │
│                                                      │
│  Actions per status:                                 │
│  • Pending    → [Confirm] [No-Show]                  │
│  • Confirmed  → [Start Service]                      │
│  • In Progress→ [Complete]                           │
│  • Completed  → (no actions, done)                   │
└──────────────────────────────────────────────────────┘
```

**What the barber can do:**
- **Filter** by date (today, this week, custom) and status
- **Confirm** — move pending booking to confirmed
- **Start Service** — mark customer as "in progress" (they're in the chair)
- **Complete** — mark as done
- **No-Show** — customer didn't arrive

---

### 6. Manage Live Queue

```
┌──────────────────────────────────────────────────────┐
│  Live Queue                          [+ Add Walk-in] │
│  Manage walk-in customers                            │
│                                                      │
│  Now Serving                                         │
│  ┌────────────────────────────────────────────────┐  │
│  │  🔵 #1 Ahmed — Haircut (started 5 min ago)     │  │
│  │                                    [Complete]  │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  Waiting (2 people • ~35 min total wait)             │
│  ┌────────────────────────────────────────────────┐  │
│  │  ⏳ #2 Carlos — Beard Trim     ~10 min wait    │  │
│  │                          [Next]  [Remove]      │  │
│  ├────────────────────────────────────────────────┤  │
│  │  ⏳ #3 David — Haircut         ~35 min wait    │  │
│  │                          [Next]  [Remove]      │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  │
│  │ Add Walk-in Modal:                             │  │
│  │  Name:    [ Customer name       ]              │  │
│  │  Service: [ Select service  ▼   ]              │  │
│  │                      [Cancel]  [Add]           │  │
│  └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘  │
└──────────────────────────────────────────────────────┘
```

**What the barber can do:**
- **Add walk-in** — click "+ Add Walk-in" → enter name + select service → added to end of queue
- **Complete** current customer → moves to next in line automatically
- **Next** — manually advance someone to "in service"
- **Remove** — remove someone from the queue (they left)
- All changes broadcast via Supabase Realtime → customers watching the queue page see updates instantly

---

### 7. Shop Settings

```
┌──────────────────────────────────────────────────────┐
│  Shop Settings                                       │
│  Manage your shop profile                            │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │  Cover Image: [Upload / Change]                │  │
│  │                                                │  │
│  │  Shop Name:    [ Classic Cuts Barbershop  ]    │  │
│  │  Description:  [ Best barber in town...   ]    │  │
│  │  Address:      [ 123 Main Street          ]    │  │
│  │  City:         [ New York                 ]    │  │
│  │  Phone:        [ +1 234 567 8900          ]    │  │
│  │  Queue Enabled: [ON]                           │  │
│  │                                                │  │
│  │  [Save Changes]                                │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

**What the barber can do:**
- Update shop name, description, address, city, phone
- Upload/change cover image (displayed on shop cards + detail page)
- Toggle queue feature ON/OFF
- Changes reflect immediately on customer-facing pages

---

## Live Slot Visibility

Before booking, customers can see the **live status of today's schedule** at any shop. This helps them understand wait times and pick the best slot.

### What the customer sees on the shop detail page

```
┌──────────────────────────────────────────────────────┐
│  Today's Schedule — Classic Cuts                     │
│  Barber: John                                        │
│                                                      │
│  ┌────────┬──────────┬──────────┬────────────────┐  │
│  │  Time  │ Customer │ Service  │ Status         │  │
│  ├────────┼──────────┼──────────┼────────────────┤  │
│  │  9:00  │ Ahmed    │ Haircut  │ ✂️ Cutting      │  │
│  │  9:30  │ Carlos   │ Beard    │ 🔜 Next Up     │  │
│  │ 10:00  │ David    │ Haircut  │ ⏳ Waiting     │  │
│  │ 10:30  │ (empty)  │          │ ✅ Available   │  │
│  │ 11:00  │ Emma     │ Full Svc │ 🕐 Booked      │  │
│  │ 11:30  │ (empty)  │          │ ✅ Available   │  │
│  │ 12:00  │ (empty)  │          │ ✅ Available   │  │
│  └────────┴──────────┴──────────┴────────────────┘  │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │  2 waiting  •  Est. wait: ~25 min              │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  [        Book an Available Slot        ]            │
└──────────────────────────────────────────────────────┘
```

### Status Labels Explained

| Label | Meaning | How it's determined |
|-------|---------|---------------------|
| ✂️ **Cutting** | Barber is currently serving this customer | Booking `status = 'in_progress'` |
| 🔜 **Next Up** | This customer is next in line | First `confirmed` booking after the cutting one |
| ⏳ **Waiting** | Customer is waiting for their turn | `confirmed` booking, not yet next |
| 🕐 **Booked** | Slot is reserved for a future customer | `confirmed` booking, far in future |
| ✅ **Available** | Slot is free — customer can book this! | No booking exists for this time |

### Approximate Wait Time Calculation

For each person waiting:
1. Find the booking currently `in_progress` (Cutting)
2. Calculate remaining time: `service_duration - (now - started_at)`
3. Add up durations of all bookings between "Cutting" and this person
4. Result = estimated wait in minutes

**Example:**
- Ahmed is Cutting (Haircut 30 min, started 10 min ago) → 20 min remaining
- Carlos is Next Up (Beard 20 min) → wait = 20 min (Ahmed's remaining)
- David is Waiting (Haircut 30 min) → wait = 20 + 20 = 40 min

### Reaching Time

Each booking shows its `starts_at` time. This is the **scheduled arrival time**. If the customer sees they're booked for 10:30 AM, they know to arrive by then.

---

## Booking Swap Feature

Users can **swap their booking time** with another user at the same shop, same day, same barber. This solves the problem of "I can't make my time — can someone else take it?"

### How it works

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  User A (booked 10:00 AM)      User B (booked 9:00 AM) │
│                                                         │
│  User A sees the schedule:                              │
│                                                         │
│   9:00  │ User B  │ Haircut  │ ⏳ Waiting  [Swap]      │
│  10:00  │ You     │ Haircut  │ ⏳ Waiting              │
│                                                         │
│  User A clicks [Swap] on User B's 9:00 slot             │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Request Swap                                     │  │
│  │                                                   │  │
│  │  You want:  9:00 AM (User B's slot)               │  │
│  │  You offer: 10:00 AM (your slot)                  │  │
│  │                                                   │  │
│  │  Message: "I can come earlier, swap?"  (optional)  │  │
│  │                                                   │  │
│  │              [Cancel]    [Send Request]            │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### What User B sees (incoming request)

```
┌──────────────────────────────────────────────────────┐
│  /bookings                                           │
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │  🔄 Swap Request                               │  │
│  │                                                │  │
│  │  User A wants to swap times with you:          │  │
│  │                                                │  │
│  │  Your slot:   9:00 AM  (Haircut)               │  │
│  │  Their slot: 10:00 AM  (Haircut)               │  │
│  │                                                │  │
│  │  Message: "I can come earlier, swap?"          │  │
│  │                                                │  │
│  │  Expires: 8:45 AM (15 min before your slot)    │  │
│  │                                                │  │
│  │              [Decline]     [Accept Swap]        │  │
│  └────────────────────────────────────────────────┘  │
│                                                      │
│  My Bookings                                         │
│  ┌────────────────────────────────────────────────┐  │
│  │  Haircut at Classic Cuts                       │  │
│  │  9:00 AM — Mar 20, 2026                        │  │
│  │  [Confirmed] ✅                                │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

### After swap is accepted

```
Before Swap:                    After Swap:
  User A → 10:00 AM              User A → 9:00 AM  ✅
  User B →  9:00 AM              User B → 10:00 AM ✅

Both users receive a notification:
"Swap completed! Your new time is [X]:00 AM"
```

### Swap Rules

| Rule | Detail |
|------|--------|
| Same shop | Both bookings must be at the same barber shop |
| Same day | Both bookings must be on the same calendar day |
| Same barber | Both bookings must be with the same barber |
| Confirmed only | Both bookings must have status `confirmed` (not pending/cancelled) |
| Expiry | Request auto-expires **15 minutes before the earlier slot** |
| One at a time | Only one active swap request per booking pair |
| Multiple requests | A user CAN send swap requests to multiple different users |
| Accept = instant | When accepted, times swap atomically in the database |
| Decline = nothing | Declined request changes nothing, original times stay |
| Cancel | Requester can cancel their own pending request anytime |

### Swap Flow Diagram

```
User A                                    User B
  │                                         │
  │  Views shop schedule                    │
  │  Sees User B's slot                     │
  │  Clicks [Swap]                          │
  │                                         │
  ├──── Swap Request Created ──────────────►│
  │     status: 'pending'                   │
  │     expires: 15 min before              │
  │     earlier slot                        │
  │                                         │
  │                              Sees notification
  │                              on /bookings page
  │                                         │
  │                              ┌──────────┤
  │                              │  Choose  │
  │                              ├──────────┤
  │                              ▼          ▼
  │                          [Accept]   [Decline]
  │                              │          │
  │                              │          │
  │◄─── Times Swapped ──────────┘          │
  │     A gets B's time                     │
  │     B gets A's time                     │
  │     All other pending swaps             │
  │     for these bookings expire           │
  │                                         │
  │                                    Nothing
  │                                    changes
  │
  │  If no response before expires_at:
  │  Request auto-expires → Nothing changes
```

### Where swap appears in the UI

| Page | What shows |
|------|------------|
| `/shops/[shopId]` (schedule view) | [Swap] button next to each booked slot (only if you have a booking same day/barber) |
| `/bookings` | Incoming swap requests as notification cards at the top |
| `/bookings/[bookingId]` | Sent swap requests for this booking + incoming requests |

---

## Booking Lifecycle

Every booking goes through these states:

```
                    ┌──────────┐
                    │ Customer │
                    │ books    │
                    └────┬─────┘
                         ▼
                   ┌───────────┐     Payment fails     ┌───────────┐
                   │  PENDING  │ ─────────────────────► │ CANCELLED │
                   │  (yellow) │     or expires (15m)   │   (red)   │
                   └─────┬─────┘                        └───────────┘
                         │
                         │ Payment succeeds
                         ▼                              ┌───────────┐
                   ┌───────────┐     Customer cancels   │ CANCELLED │
                   │ CONFIRMED │ ─────────────────────► │   (red)   │
                   │  (blue)   │                        │ + Refund  │
                   └─────┬─────┘                        └───────────┘
                         │
                         │ Barber starts service
                         ▼                              ┌───────────┐
                   ┌───────────┐     Customer no-show   │  NO SHOW  │
                   │IN PROGRESS│ ─────────────────────► │  (gray)   │
                   │ (purple)  │                        └───────────┘
                   └─────┬─────┘
                         │
                         │ Barber completes
                         ▼
                   ┌───────────┐
                   │ COMPLETED │
                   │  (green)  │
                   └───────────┘
```

| Status | Who triggers | What happens |
|--------|-------------|--------------|
| Pending | System (on booking creation) | Waiting for payment. Expires after 15 min. |
| Confirmed | System (on payment success) | Payment received. Appointment is locked in. |
| In Progress | Barber (clicks "Start") | Customer is being served. |
| Completed | Barber (clicks "Complete") | Service is done. |
| Cancelled | Customer (clicks "Cancel") or System (expiry) | Booking voided. Refund issued if paid. |
| No Show | Barber (clicks "No Show") | Customer didn't arrive. No refund. |

---

## Queue Lifecycle

Each person in the queue goes through:

```
                   ┌───────────┐
                   │  Walk-in  │
                   │  arrives  │
                   └─────┬─────┘
                         │
                         │ Barber adds to queue / Customer joins online
                         ▼
                   ┌───────────┐                        ┌───────────┐
                   │  WAITING  │     Customer leaves    │  REMOVED  │
                   │  (yellow) │ ─────────────────────► │  (gray)   │
                   └─────┬─────┘                        └───────────┘
                         │
                         │ Barber clicks "Next"
                         ▼
                   ┌───────────┐
                   │IN SERVICE │
                   │  (blue)   │
                   └─────┬─────┘
                         │
                         │ Barber clicks "Complete"
                         ▼
                   ┌───────────┐
                   │ COMPLETED │
                   │  (green)  │
                   └───────────┘
```

| Status | Meaning |
|--------|---------|
| Waiting | In line, not yet being served. Has estimated wait time. |
| In Service | Currently in the barber's chair. |
| Completed | Service finished. Removed from active queue. |
| Removed | Left the queue before being served. |

---

## Payment Lifecycle

```
                   ┌───────────┐
                   │ Customer  │
                   │ clicks    │
                   │ "Pay Now" │
                   └─────┬─────┘
                         │
                         │ Create PaymentIntent
                         ▼
                   ┌───────────┐
                   │  PENDING  │
                   │           │
                   └─────┬─────┘
                         │
                    ┌────┴────┐
                    ▼         ▼
             ┌───────────┐  ┌───────────┐
             │ SUCCEEDED │  │  FAILED   │
             │           │  │           │
             │ Booking   │  │ Customer  │
             │ confirmed │  │ can retry │
             └─────┬─────┘  └───────────┘
                   │
                   │ Customer cancels later
                   ▼
             ┌───────────┐
             │ REFUNDED  │
             │           │
             │ Money     │
             │ returned  │
             └───────────┘
```

| Status | Meaning |
|--------|---------|
| Pending | PaymentIntent created, waiting for card confirmation |
| Succeeded | Payment received. Booking automatically confirmed. |
| Failed | Card declined or error. Customer can try another card. |
| Refunded | Booking cancelled after payment. Deposit returned via Stripe. |

---

## Complete Flow Diagram

The entire app from first visit to completed booking:

```
                              ┌──────────────┐
                              │   User opens  │
                              │   BarberBook  │
                              └──────┬───────┘
                                     │
                              ┌──────┴───────┐
                              │  Has account? │
                              └──┬────────┬──┘
                                 │        │
                               Yes       No
                                 │        │
                                 ▼        ▼
                          ┌─────────┐  ┌──────────┐
                          │  Login  │  │ Register │
                          └────┬────┘  │ as...    │
                               │       └──┬────┬──┘
                               │          │    │
                               │    Customer  Barber
                               │          │    │
                               │          ▼    ▼
                               │       ┌────┐┌──────────┐
                               │       │ /  ││/dashboard │
                               │       └──┬─┘└────┬─────┘
                               │          │       │
                          ┌────┴──────────┘       │
                          ▼                       ▼
                    ┌────────────┐          ┌────────────┐
                    │  CUSTOMER  │          │   BARBER   │
                    │   FLOW     │          │   FLOW     │
                    └─────┬──────┘          └─────┬──────┘
                          │                       │
               ┌──────────┼──────────┐    ┌──────┼───────────┐
               ▼          ▼          ▼    ▼      ▼           ▼
          ┌─────────┐┌────────┐┌────────┐┌──────┐┌────────┐┌──────┐
          │ Browse  ││ My     ││  Live  ││Manage││Manage  ││Manage│
          │ & Book  ││Bookings││ Queue  ││Servic││Schedule││Queue │
          └────┬────┘└────────┘└────────┘└──────┘└────────┘└──┬───┘
               │                                              │
               ▼                                              │
          ┌─────────┐                                         │
          │ Select  │                                         │
          │ Shop    │                                         │
          └────┬────┘                                         │
               ▼                                              │
          ┌─────────┐                                         │
          │ Booking │                                         │
          │ Wizard  │                                         │
          │ (4step) │                                         │
          └────┬────┘                                         │
               ▼                                              │
          ┌─────────┐              ┌──────────┐              │
          │  Pay    │──── Stripe ──│ Webhook  │              │
          │ Deposit │   confirms   │ confirms │              │
          └────┬────┘              │ booking  │              │
               │                   └──────────┘              │
               ▼                                              │
          ┌─────────┐         ┌──────────────┐               │
          │ Booking │◄────────│ Barber sees  │◄──────────────┘
          │Confirmed│         │ appointment  │
          └────┬────┘         │ in dashboard │
               │              └──────┬───────┘
               │                     │
               │    Day of appointment
               │                     │
               ▼                     ▼
          ┌─────────┐         ┌──────────────┐
          │Customer │         │ Barber marks  │
          │ arrives │────────►│ "In Progress" │
          └─────────┘         └──────┬───────┘
                                     │
                                     ▼
                              ┌──────────────┐
                              │ Barber marks  │
                              │ "Completed"   │
                              └──────┬───────┘
                                     │
                                     ▼
                              ┌──────────────┐
                              │   Done! ✅    │
                              └──────────────┘
```

---

## Swap Request Lifecycle

Every swap request goes through these states:

```
                   ┌───────────────┐
                   │  User A sends │
                   │  swap request │
                   └──────┬────────┘
                          │
                          ▼
                   ┌───────────┐
                   │  PENDING  │
                   │  (yellow) │
                   └─────┬─────┘
                         │
              ┌──────────┼──────────────┐
              │          │              │
              ▼          ▼              ▼
       ┌───────────┐ ┌──────────┐ ┌───────────┐
       │ ACCEPTED  │ │ DECLINED │ │  EXPIRED  │
       │  (green)  │ │  (red)   │ │  (gray)   │
       │           │ │          │ │           │
       │ Times     │ │ Nothing  │ │ 15 min    │
       │ swapped!  │ │ changes  │ │ before    │
       └───────────┘ └──────────┘ │ slot time │
                                   └───────────┘

       Also possible:
       ┌───────────┐
       │ CANCELLED │  ← Requester cancels their own request
       │  (gray)   │
       └───────────┘
```

| Status | Who triggers | What happens |
|--------|-------------|--------------|
| Pending | System (on request creation) | Waiting for target user to respond |
| Accepted | Target user (clicks "Accept") | Both bookings' times swap atomically. All other pending swaps for these bookings expire. |
| Declined | Target user (clicks "Decline") | Nothing changes. Request is closed. |
| Expired | System (auto, 15 min before earlier slot) | Time ran out. Nothing changes. |
| Cancelled | Requester (clicks "Cancel") | Requester withdrew the request. Nothing changes. |

---

## Navigation Map

### Customer Pages
| Route | Page | Access |
|-------|------|--------|
| `/` | Home — shop discovery + search | Public |
| `/login` | Login form | Public |
| `/register` | Customer registration | Public |
| `/register/barber` | Barber registration | Public |
| `/shops/[shopId]` | Shop detail + booking wizard | Public |
| `/shops/[shopId]/queue` | Live queue status | Public |
| `/bookings` | My bookings list | Auth required |
| `/bookings/[bookingId]` | Booking detail | Auth required |
| `/profile` | Profile settings | Auth required |

### Barber Pages
| Route | Page | Access |
|-------|------|--------|
| `/dashboard` | Overview + stats | Barber only |
| `/dashboard/appointments` | Manage appointments | Barber only |
| `/dashboard/services` | Manage services | Barber only |
| `/dashboard/schedule` | Weekly schedule editor | Barber only |
| `/dashboard/queue` | Live queue manager | Barber only |
| `/dashboard/shop` | Shop profile settings | Barber only |
