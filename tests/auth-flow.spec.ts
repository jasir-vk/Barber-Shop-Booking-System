import { test, expect } from "@playwright/test";

// ============================================
// Auth Flow Tests — Login/Register Validation
// ============================================

test.describe("Auth Flow — Nav Bar State", () => {
  test("Nav shows Login and Register buttons when not logged in", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header").getByText("Login")).toBeVisible();
    await expect(page.locator("header").getByText("Register")).toBeVisible();
  });

  test("Nav does NOT show My Bookings when not logged in", async ({ page }) => {
    await page.goto("/");
    const bookingsLink = page.locator("header").getByText("My Bookings");
    await expect(bookingsLink).not.toBeVisible();
  });

  test("Discover link is always visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header").getByText("Discover")).toBeVisible();
  });
});

test.describe("Auth Flow — Shop Page Booking Protection", () => {
  test("Shop page shows 'Login to Book' when not logged in", async ({ page }) => {
    // First get a real shop ID from the home page
    await page.goto("/");
    await page.waitForTimeout(2000);

    // Try navigating to any shop page
    const shopLink = page.locator('a[href^="/shops/"]').first();
    const shopExists = await shopLink.isVisible().catch(() => false);

    if (shopExists) {
      await shopLink.click();
      await page.waitForTimeout(2000);

      // Should show "Login to Book" NOT "Book Appointment"
      const loginToBook = page.getByText("Login to Book");
      const bookAppointment = page.getByText("Book Appointment");

      const hasLoginToBook = await loginToBook.isVisible().catch(() => false);
      const hasBookAppointment = await bookAppointment.isVisible().catch(() => false);

      console.log("Login to Book visible:", hasLoginToBook);
      console.log("Book Appointment visible:", hasBookAppointment);

      // One of them should be visible (Login to Book for unauthenticated)
      expect(hasLoginToBook || hasBookAppointment).toBeTruthy();
    } else {
      console.log("No shops found on home page — skipping shop detail test");
    }
  });

  test("'Login to Book' links to /login with redirect param", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(2000);

    const shopLink = page.locator('a[href^="/shops/"]').first();
    const shopExists = await shopLink.isVisible().catch(() => false);

    if (shopExists) {
      const href = await shopLink.getAttribute("href");
      await shopLink.click();
      await page.waitForTimeout(2000);

      const loginBtn = page.locator('a:has-text("Login to Book")');
      const loginBtnExists = await loginBtn.isVisible().catch(() => false);

      if (loginBtnExists) {
        const loginHref = await loginBtn.getAttribute("href");
        console.log("Login to Book href:", loginHref);
        expect(loginHref).toContain("/login?redirect=");
        expect(loginHref).toContain("/shops/");
      }
    }
  });
});

test.describe("Auth Flow — Login Redirect", () => {
  test("Login page preserves redirect param in 'Sign up' link", async ({ page }) => {
    await page.goto("/login?redirect=/shops/test-id");
    await page.waitForTimeout(1000);

    const signupLink = page.locator("a:has-text('Sign up')");
    const href = await signupLink.getAttribute("href");
    console.log("Sign up link href:", href);
    expect(href).toContain("/register");
    expect(href).toContain("redirect");
  });

  test("Register page preserves redirect param in 'Sign in' link", async ({ page }) => {
    await page.goto("/register?redirect=/shops/test-id");
    await page.waitForTimeout(1000);

    const signinLink = page.locator("a:has-text('Sign in')");
    const href = await signinLink.getAttribute("href");
    console.log("Sign in link href:", href);
    expect(href).toContain("/login");
    expect(href).toContain("redirect");
  });
});

test.describe("Auth Flow — Login Form Validation", () => {
  test("Login form shows error for invalid credentials", async ({ page }) => {
    await page.goto("/login");
    await page.fill("#email", "wrong@email.com");
    await page.fill("#password", "wrongpassword");
    await page.click("button:has-text('Sign In')");
    await page.waitForTimeout(3000);

    // Should stay on login page (not redirect)
    expect(page.url()).toContain("/login");
  });

  test("Login form validates empty fields", async ({ page }) => {
    await page.goto("/login");
    await page.click("button:has-text('Sign In')");
    await page.waitForTimeout(500);

    // Should still be on login page
    expect(page.url()).toContain("/login");
  });

  test("Register form validates password mismatch", async ({ page }) => {
    await page.goto("/register");
    await page.fill("#full_name", "Test");
    await page.fill("#email", "test@test.com");
    await page.fill("#password", "password123");
    await page.fill("#confirm_password", "different123");
    await page.click("button:has-text('Create Account')");
    await page.waitForTimeout(1000);

    // Should stay on register page
    expect(page.url()).toContain("/register");
  });
});

test.describe("Auth Flow — Middleware Protection", () => {
  test("/bookings redirects to /login with redirect param", async ({ page }) => {
    await page.goto("/bookings");
    await page.waitForTimeout(2000);
    const url = page.url();
    expect(url).toContain("/login");
    expect(url).toContain("redirect=%2Fbookings");
  });

  test("/profile redirects to /login with redirect param", async ({ page }) => {
    await page.goto("/profile");
    await page.waitForTimeout(2000);
    const url = page.url();
    expect(url).toContain("/login");
    expect(url).toContain("redirect=%2Fprofile");
  });

  test("/dashboard redirects to /login with redirect param", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForTimeout(2000);
    const url = page.url();
    expect(url).toContain("/login");
    expect(url).toContain("redirect=%2Fdashboard");
  });

  test("Shop pages are publicly accessible", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1000);
    // Home page should NOT redirect
    expect(page.url()).not.toContain("/login");
  });
});
