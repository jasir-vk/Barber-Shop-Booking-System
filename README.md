# BarberBook

**Book your barber, skip the wait.** A modern barber shop booking platform with real-time queue tracking, instant appointments, and online payments.

---

## The Problem

Men waste hours waiting in barber shops with no idea how long the wait is, whether their barber is available, or if there's even a free slot. Walk in, sit down, hope for the best.

## The Solution

**BarberBook** lets customers discover barber shops, book appointments at specific times, see live queue status before visiting, and pay deposits online. Barbers get a powerful dashboard to manage services, schedules, appointments, and walk-in queues.

---

## Features

### For Customers
- Browse and search barber shops by name or city
- View shop details, services, prices, and barbers
- Book appointments with a 4-step wizard (service, barber, time, pay)
- Pay deposit online via Stripe
- Track booking status (pending, confirmed, in-progress, completed)
- View live queue status with real-time updates
- Join walk-in queue remotely
- Dark/light mode

### For Barbers
- Register and set up shop profile in one step
- Add/edit/delete services with custom pricing and durations
- Set weekly schedule with day-off overrides
- View and manage all appointments (confirm, start, complete, no-show)
- Run a live walk-in queue (add walk-ins, serve next, remove)
- Dashboard with stats (today's bookings, revenue, queue count)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI Components | shadcn/ui v4 + Radix |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| State Management | Zustand |
| Backend & Database | Supabase (PostgreSQL) |
| Authentication | Supabase Auth |
| Real-time | Supabase Realtime |
| Payments | Stripe |
| Form Validation | React Hook Form + Zod |
| Icons | Lucide React |

---

## Prerequisites

- **Node.js** 18+ installed
- **npm** (comes with Node.js)
- **Supabase** account (free tier works) — [supabase.com](https://supabase.com)
- **Stripe** account (test mode) — [stripe.com](https://stripe.com)

---

## Getting Started

### 1. Clone and Install

```bash
cd "E:/personal project/Barber-Booking/barber-booking"
npm install
```

### 2. Set Up Environment Variables

Copy the example env file and fill in your keys:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
# Supabase (from https://supabase.com/dashboard/project/_/settings/api)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe (from https://dashboard.stripe.com/apikeys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set Up Supabase Database

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Run the SQL migrations from [BARBERBOOK.md](./BARBERBOOK.md#database-schema-supabase-sql) — all tables, RLS policies, functions, and triggers
4. Enable **Realtime** on the `queue_entries` table (Database > Replication)

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server at localhost:3000 |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## Project Structure

```
src/
├── app/                    # Next.js pages and routes
│   ├── (auth)/             # Login, register pages
│   ├── (customer)/         # Home, shop detail, bookings, profile
│   ├── (barber)/           # Dashboard, services, schedule, queue
│   └── api/                # API routes (bookings, payments, webhooks)
│
├── components/             # Shared UI components
│   ├── ui/                 # shadcn/ui primitives (button, card, etc.)
│   ├── layout/             # Navigation, sidebar, footer
│   └── shared/             # PageHeader, EmptyState, StatusBadge, etc.
│
├── features/               # Feature modules (business logic + UI)
│   ├── auth/               # Login, register, user management
│   ├── shops/              # Shop discovery and management
│   ├── booking/            # Booking wizard and management
│   ├── queue/              # Live queue system
│   ├── payments/           # Stripe payment integration
│   └── dashboard/          # Barber dashboard components
│
├── lib/                    # Service layer
│   ├── supabase/           # Supabase client (browser, server, admin)
│   ├── stripe/             # Stripe client and config
│   └── utils/              # Helpers (cn, format, constants)
│
├── types/                  # TypeScript types (database models, common)
├── providers/              # React context providers (theme, supabase, toast)
└── middleware.ts            # Auth and role-based route protection
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (server-side only) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key (test mode) |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret key (server-side only) |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook signing secret |
| `NEXT_PUBLIC_APP_URL` | Yes | App URL (http://localhost:3000 for dev) |

---

## Documentation

| File | Description |
|------|-------------|
| [BARBERBOOK.md](./BARBERBOOK.md) | Complete technical blueprint — file structure, database schema, all 6 implementation phases |
| [APP-WORKFLOW.md](./APP-WORKFLOW.md) | Full app workflow — user journeys, screen mockups, booking/queue/payment lifecycles |

---

## Deployment

### Vercel (Frontend)

1. Push your code to GitHub
2. Import the repository on [vercel.com](https://vercel.com)
3. Add all environment variables in Vercel project settings
4. Deploy

### Supabase (Backend)

Your Supabase project is already hosted. Just make sure:
- All SQL migrations are applied
- Realtime is enabled on `queue_entries`
- RLS policies are in place

---

## License

This project is private and not licensed for public distribution.
