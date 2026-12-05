import { test, expect } from "@playwright/test";

// ============================================
// PHASE 1: Foundation Tests
// ============================================

test.describe("Phase 1 — Pages Load", () => {
  test("Home page loads with hero and shop section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=Book Your Barber")).toBeVisible();
    await expect(page.locator("text=Skip the Wait")).toBeVisible();
  });

  test("Login page loads with form", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("text=Welcome back")).toBeVisible();
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();
    await expect(page.locator("button:has-text('Sign In')")).toBeVisible();
  });

  test("Customer register page loads", async ({ page }) => {
    await page.goto("/register");
    await expect(page.locator("text=Create an account")).toBeVisible();
    await expect(page.locator("#full_name")).toBeVisible();
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();
    await expect(page.locator("#confirm_password")).toBeVisible();
  });

  test("Barber register page loads with shop fields", async ({ page }) => {
    await page.goto("/register/barber");
    await expect(page.locator("text=Register as a barber")).toBeVisible();

    await page.fill("#full_name", "Test Barber");
    await page.fill("#email", "test-barber@example.com");
    await page.fill("#password", "TestPass123");
    await page.fill("#confirm_password", "TestPass123");
    await page.click("button:has-text('Next')");

    await expect(page.locator("#shop_name")).toBeVisible();
    await expect(page.locator("#shop_address")).toBeVisible();
    await expect(page.locator("#shop_city")).toBeVisible();
  });

  test("404 page shows for unknown static routes", async ({ page }) => {
    // Middleware may redirect dynamic routes, so test with _not-found
    await page.goto("/");
    const response = await page.goto("/this-page-does-not-exist-at-all-xyz");
    // Either shows 404 page or redirects via middleware
    const content = await page.textContent("body");
    const is404 = content?.includes("404") || content?.includes("doesn't exist");
    const isRedirected = page.url().includes("/login");
    expect(is404 || isRedirected).toBeTruthy();
  });

  test("My Bookings page loads or redirects to login", async ({ page }) => {
    await page.goto("/bookings");
    await page.waitForTimeout(2000);
    const url = page.url();
    const hasContent =
      url.includes("/login") ||
      (await page.locator("text=My Bookings").isVisible().catch(() => false));
    expect(hasContent).toBeTruthy();
  });

  test("Dashboard page loads or redirects to login", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForTimeout(2000);
    const url = page.url();
    const hasContent =
      url.includes("/login") ||
      (await page.locator("text=Dashboard").isVisible().catch(() => false));
    expect(hasContent).toBeTruthy();
  });
});

test.describe("Phase 1 — Navigation", () => {
  test("Customer nav has logo and links", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header").getByText("BarberBook")).toBeVisible();
  });

  test("Login page links to register", async ({ page }) => {
    await page.goto("/login");
    const signupLink = page.locator("a:has-text('Sign up')");
    await expect(signupLink).toBeVisible();
    await signupLink.click();
    await expect(page).toHaveURL(/\/register/);
  });

  test("Register page links to login", async ({ page }) => {
    await page.goto("/register");
    const signinLink = page.locator("a:has-text('Sign in')");
    await expect(signinLink).toBeVisible();
    await signinLink.click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("Register page links to barber registration", async ({ page }) => {
    await page.goto("/register");
    const barberLink = page.locator("a:has-text('Register as barber')");
    await expect(barberLink).toBeVisible();
    await barberLink.click();
    await expect(page).toHaveURL(/\/register\/barber/);
  });
});

test.describe("Phase 1 — Auth Forms Validation", () => {
  test("Register form validates password match", async ({ page }) => {
    await page.goto("/register");
    await page.fill("#full_name", "Test User");
    await page.fill("#email", "test@example.com");
    await page.fill("#password", "password123");
    await page.fill("#confirm_password", "different123");
    await page.click("text=Create Account");
    await page.waitForTimeout(1000);
    // Should show mismatch error or stay on page
    const url = page.url();
    expect(url).toContain("/register");
  });
});

test.describe("Phase 1 — Design System", () => {
  test("Dark mode toggle exists", async ({ page }) => {
    await page.goto("/");
    const themeButton = page.locator("button:has-text('Toggle theme')").first();
    await expect(themeButton).toBeAttached();
  });

  test("Footer renders with BarberBook branding", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("footer")).toBeVisible();
    const footerText = await page.locator("footer").textContent();
    expect(footerText).toContain("BarberBook");
  });
});
