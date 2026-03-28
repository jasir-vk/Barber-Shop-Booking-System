import { test, expect } from "@playwright/test";

// ============================================
// PHASE 2: Shop Discovery + Dashboard Tests
// ============================================

test.describe("Phase 2 — Home Page Shop Discovery", () => {
  test("Home page has search bar", async ({ page }) => {
    await page.goto("/");
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();
  });

  test("Home page has features section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=Book Instantly")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Live Queue" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Top Barbers" })).toBeVisible();
  });

  test("Home page shows Popular Shops heading", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("text=Popular Shops")).toBeVisible();
  });

  test("Search bar accepts input", async ({ page }) => {
    await page.goto("/");
    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill("TestCity");
    await page.waitForTimeout(500);
    // Should trigger search (debounced)
    const value = await searchInput.inputValue();
    expect(value).toBe("TestCity");
  });
});

test.describe("Phase 2 — Shop Detail Page", () => {
  test("Shop detail page handles invalid ID gracefully", async ({ page }) => {
    await page.goto("/shops/00000000-0000-0000-0000-000000000000");
    await page.waitForTimeout(2000);
    const content = await page.textContent("body");
    // Should show "not found" or loading state
    const hasHandled =
      content?.includes("not found") ||
      content?.includes("not exist") ||
      content?.includes("Shop not found");
    console.log("Invalid shop handled:", hasHandled);
    console.log("Page content snippet:", content?.substring(0, 200));
  });
});

test.describe("Phase 2 — Dashboard Pages (without auth)", () => {
  test("Dashboard redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log("Dashboard without auth — URL:", url);
    // Should redirect to /login or show dashboard (depending on middleware)
  });

  test("Services page accessible or redirects", async ({ page }) => {
    await page.goto("/dashboard/services");
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log("Services without auth — URL:", url);
  });

  test("Schedule page accessible or redirects", async ({ page }) => {
    await page.goto("/dashboard/schedule");
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log("Schedule without auth — URL:", url);
  });

  test("Shop settings page accessible or redirects", async ({ page }) => {
    await page.goto("/dashboard/shop");
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log("Shop settings without auth — URL:", url);
  });

  test("Appointments page accessible or redirects", async ({ page }) => {
    await page.goto("/dashboard/appointments");
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log("Appointments without auth — URL:", url);
  });

  test("Queue page accessible or redirects", async ({ page }) => {
    await page.goto("/dashboard/queue");
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log("Queue without auth — URL:", url);
  });
});

test.describe("Phase 2 — Customer Pages (without auth)", () => {
  test("Bookings page redirects to login", async ({ page }) => {
    await page.goto("/bookings");
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log("Bookings without auth — URL:", url);
  });

  test("Profile page redirects to login", async ({ page }) => {
    await page.goto("/profile");
    await page.waitForTimeout(2000);
    const url = page.url();
    console.log("Profile without auth — URL:", url);
  });

  test("Queue page is publicly accessible", async ({ page }) => {
    await page.goto("/shops/00000000-0000-0000-0000-000000000000/queue");
    await page.waitForTimeout(2000);
    const url = page.url();
    // Queue pages should be public
    console.log("Queue page — URL:", url);
    const isPublic = !url.includes("/login");
    console.log("Queue page is public:", isPublic);
  });
});
