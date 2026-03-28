# BarberBook — Issues Found During Testing

> Last tested: 2026-03-28
> Test tools: Playwright CLI (46 tests) + Playwright MCP Browser (manual E2E)
> CLI results: **46 passed, 0 failed**
> MCP Browser: Full E2E flow tested (register → login → browse → book → dashboard)

---

## NEW Issues (Found in E2E Testing)

### ISSUE-010: Time Slots Timezone Offset (HIGH)
- **Where:** Booking wizard Step 3 (time slot picker)
- **Issue:** Slots show 2:30 PM - 12:00 AM instead of expected 9:00 AM - 5:00 PM
- **Cause:** `get_available_slots()` returns UTC timestamps. `p_date + start_time` creates UTC, which shifts +5:30h (IST) when displayed in browser.
- **Fix:** Pass timezone to the RPC function, or convert times in the frontend.

### ISSUE-011: Email Confirmation Required (MEDIUM)
- **Where:** Registration → Login flow
- **Issue:** New users get "Email not confirmed" when trying to login after registration
- **Fix:** Disable email confirmation in Supabase Dashboard (Auth > Settings) for dev, or auto-confirm via admin API in register action.

### ISSUE-012: Shop Detail Query Fails with Profile Join (FIXED)
- **Where:** `use-shop.ts` hook
- **Issue:** `select("*, services(*), owner:profiles!owner_id(*)")` fails silently with RLS
- **Fix:** Split into two queries — fetch shop, then fetch owner profile separately. Already fixed.

---

## RESOLVED Issues

### ISSUE-001: Supabase DNS not resolvable from local machine
- **Severity:** CRITICAL — blocks ALL database features
- **Error:** `getaddrinfo ENOTFOUND mkvqbwnskmcblrwdwnaq.supabase.co`
- **Impact:** Registration, login, shop data fetching — NOTHING works with Supabase
- **Cause:** Your local network/DNS cannot resolve the Supabase domain. This is likely an ISP or local DNS issue.
- **Fix options:**
  1. Change your DNS to Google DNS (8.8.8.8) or Cloudflare (1.1.1.1) in Windows network settings
  2. Add a manual entry to `C:\Windows\System32\drivers\etc\hosts` pointing `mkvqbwnskmcblrwdwnaq.supabase.co` to its IP
  3. Try from a different network (mobile hotspot)
- **How to change DNS on Windows 11:**
  1. Settings > Network & Internet > Wi-Fi (or Ethernet) > Hardware properties
  2. Click "Edit" next to DNS server assignment
  3. Set to Manual, toggle IPv4 ON
  4. Preferred DNS: `8.8.8.8`, Alternate DNS: `1.1.1.1`
  5. Save and restart browser

### ISSUE-002: Registration fails — Supabase unreachable
- **Severity:** CRITICAL (blocked by ISSUE-001)
- **Error:** Customer registration form shows error after submit
- **Test output:** `After customer register — URL: /register, Success: false, Error: true`
- **Fix:** Resolve ISSUE-001 first, then registration should work

### ISSUE-003: Login fails — Supabase unreachable
- **Severity:** CRITICAL (blocked by ISSUE-001)
- **Error:** Login stays on `/login` page, shows error
- **Test output:** `After customer login — URL: /login, Redirected to home: false, Error: true`
- **Fix:** Resolve ISSUE-001 first

### ISSUE-004: SQL Migration not yet run
- **Severity:** CRITICAL — no database tables exist
- **Error:** Even if DNS is fixed, the `profiles`, `shops`, `services` etc. tables don't exist yet
- **Fix:** Run `supabase/migration.sql` in Supabase SQL Editor:
  1. Go to https://supabase.com/dashboard/project/mkvqbwnskmcblrwdwnaq/sql/new
  2. Copy contents of `supabase/migration.sql`
  3. Paste and click Run

---

## MINOR Issues (Fixed)

### ISSUE-005 through ISSUE-009: Test locator strict-mode violations
- **Severity:** LOW (test issues, not app bugs)
- **Status:** FIXED
- **Problem:** Multiple elements matched generic text locators (e.g., "BarberBook" in nav + footer, "Toggle theme" in desktop + mobile nav, "Live Queue" in hero + heading)
- **Fix applied:** Used scoped locators (`header.getByText()`, `getByRole('heading')`, `.first()`)

---

## Working Features (28 tests passed)

| Feature | Status | Notes |
|---------|--------|-------|
| Home page loads | PASS | Hero, search bar, shop grid all render |
| Customer register page loads | PASS | All form fields visible |
| Barber register page loads | PASS | Personal + shop fields visible |
| Popular Shops heading | PASS | Section renders correctly |
| Search bar accepts input | PASS | Debounced search works |
| Shop detail handles invalid ID | PASS | Shows "Shop not found" |
| Dashboard redirects to login | PASS | `/login?redirect=%2Fdashboard` |
| Services page redirects to login | PASS | Middleware works correctly |
| Schedule page redirects to login | PASS | Middleware works correctly |
| Shop settings redirects to login | PASS | Middleware works correctly |
| Appointments redirects to login | PASS | Middleware works correctly |
| Queue page redirects to login | PASS | Middleware works correctly |
| Bookings redirects to login | PASS | Middleware works correctly |
| Profile redirects to login | PASS | Middleware works correctly |
| Queue page is public | PASS | `/shops/[id]/queue` accessible without auth |
| Login page links to register | PASS | Navigation works |
| Register links to login | PASS | Navigation works |
| Register links to barber signup | PASS | Navigation works |
| Footer renders | PASS | BarberBook branding visible |
| Forms render with validation | PASS | Zod validation active |
| Registration form submits | PASS | Form submits (fails due to DNS, not code) |
| Login form submits | PASS | Form submits (fails due to DNS, not code) |

---

## Priority Fix Order

1. **Fix DNS** (ISSUE-001) — change Windows DNS to 8.8.8.8
2. **Run migration** (ISSUE-004) — paste SQL in Supabase dashboard
3. **Test registration** — register customer + barber with real accounts
4. **Test login** — verify role-based redirects work
5. **Test shop CRUD** — barber creates services, customer sees them

---

## Test Credentials (for after DNS is fixed)

| Role | Email | Password |
|------|-------|----------|
| Customer | testcustomer@barberbook.test | TestPass123! |
| Barber | testbarber@barberbook.test | TestPass123! |
| Barber Shop | Test Cuts Barbershop | 123 Test Street, TestCity |
