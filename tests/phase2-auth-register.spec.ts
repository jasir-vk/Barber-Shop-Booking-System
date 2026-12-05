import { test, expect } from "@playwright/test";

// ============================================
// PHASE 2: Auth — Registration & Login Tests
// ============================================

// Test credentials
const TEST_CUSTOMER = {
  name: "Test Customer",
  email: "testcustomer@barberbook.test",
  password: "TestPass123!",
};

const TEST_BARBER = {
  name: "Test Barber",
  email: "testbarber@barberbook.test",
  password: "TestPass123!",
  shopName: "Test Cuts Barbershop",
  shopAddress: "123 Test Street",
  shopCity: "TestCity",
  shopPhone: "+1 555 000 1234",
};

test.describe("Phase 2 — Customer Registration", () => {
  test("Can fill and submit customer registration form", async ({ page }) => {
    await page.goto("/register");

    await page.fill("#full_name", TEST_CUSTOMER.name);
    await page.fill("#email", TEST_CUSTOMER.email);
    await page.fill("#password", TEST_CUSTOMER.password);
    await page.fill("#confirm_password", TEST_CUSTOMER.password);

    await page.click("text=Create Account");

    // Wait for response — should either succeed or show Supabase error
    await page.waitForTimeout(3000);

    const pageContent = await page.textContent("body");
    const url = page.url();

    // Document what happens
    console.log("After customer register — URL:", url);
    console.log(
      "Success:",
      pageContent?.includes("successfully") || url.includes("/login")
    );
    console.log(
      "Error:",
      pageContent?.includes("error") || pageContent?.includes("Error")
    );
  });
});

test.describe("Phase 2 — Barber Registration", () => {
  test("Can fill and submit barber registration form", async ({ page }) => {
    await page.goto("/register/barber");

    await page.fill("#full_name", TEST_BARBER.name);
    await page.fill("#email", TEST_BARBER.email);
    await page.fill("#password", TEST_BARBER.password);
    await page.fill("#confirm_password", TEST_BARBER.password);

    await page.click("button:has-text('Next')");

    await page.fill("#shop_name", TEST_BARBER.shopName);
    await page.fill("#shop_address", TEST_BARBER.shopAddress);
    await page.fill("#shop_city", TEST_BARBER.shopCity);
    await page.fill("#shop_phone", TEST_BARBER.shopPhone);

    await page.click("text=Create Barber Account");

    await page.waitForTimeout(3000);

    const pageContent = await page.textContent("body");
    const url = page.url();

    console.log("After barber register — URL:", url);
    console.log(
      "Success:",
      pageContent?.includes("successfully") || url.includes("/login")
    );
    console.log(
      "Error:",
      pageContent?.includes("error") || pageContent?.includes("Error")
    );
  });
});

test.describe("Phase 2 — Login", () => {
  test("Can attempt login with customer credentials", async ({ page }) => {
    await page.goto("/login");

    await page.fill('input[type="email"]', TEST_CUSTOMER.email);
    await page.fill('input[type="password"]', TEST_CUSTOMER.password);
    await page.click("text=Sign In");

    await page.waitForTimeout(3000);

    const url = page.url();
    const pageContent = await page.textContent("body");

    console.log("After customer login — URL:", url);
    console.log("Redirected to home:", url.endsWith("/") || url === "http://localhost:3000/");
    console.log(
      "Error:",
      pageContent?.includes("Invalid") || pageContent?.includes("error")
    );
  });

  test("Can attempt login with barber credentials", async ({ page }) => {
    await page.goto("/login");

    await page.fill('input[type="email"]', TEST_BARBER.email);
    await page.fill('input[type="password"]', TEST_BARBER.password);
    await page.click("text=Sign In");

    await page.waitForTimeout(3000);

    const url = page.url();
    console.log("After barber login — URL:", url);
    console.log("Redirected to dashboard:", url.includes("/dashboard"));
  });
});
