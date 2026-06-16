import { test, expect } from "@playwright/test";

const PASSWORD = "Password123!";
const CITIZEN = "user@sisms.local";
const APPROVER = "employee@sisms.local";
const AGENCY = "agency-electricity@sisms.local";
const ADMIN = "admin@sisms.local";

/** Pick Damascus (or first listed city after «not listed»). */
async function selectCity(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: /city|region|المدينة|المنطقة/i }).click();
  const damascus = page.getByRole("option", { name: /Damascus|دمشق/i });
  if (await damascus.count()) {
    await damascus.click();
    return;
  }
  await page.getByRole("option").nth(1).click();
}

async function login(page: import("@playwright/test").Page, email: string) {
  await page.goto("/login");
  await selectCity(page);
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(PASSWORD);
  await page.getByRole("button", { name: /sign in|تسجيل الدخول/i }).click();
}

async function logout(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: /log out|تسجيل الخروج/i }).click();
}

test.describe("SISMS critical flow", () => {
  test("citizen report → approver forward → agency closes with SLA visible", async ({ page }) => {
    const unique = `E2E power outage ${Date.now()}`;

    await login(page, CITIZEN);
    await expect(page).toHaveURL(/\/user/);

    await page.goto("/user/report");
    await page.getByLabel(/title|العنوان/i).fill(unique);
    await page.getByLabel(/location|الموقع/i).fill("District 7 — E2E");
    await page.locator("#description").fill("Neighbourhood power outage for over an hour.");
    await page.getByRole("button", { name: /submit|إرسال|تقديم/i }).click();

    await expect(page).toHaveURL(/\/user\/incidents\/(\d+)/);
    const match = page.url().match(/\/incidents\/(\d+)/);
    const incidentId = match?.[1];
    expect(incidentId).toBeTruthy();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(unique);
    await expect(page.getByText(/SLA|اتفاقية مستوى الخدمة/i).first()).toBeVisible();

    await logout(page);

    await login(page, APPROVER);
    await expect(page).toHaveURL(/\/employee/);
    await page.goto(`/employee/incidents/${incidentId}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(unique);

    await page.locator("#approve-dept").selectOption({ index: 1 });
    await page.getByRole("button", { name: /approve|اعتماد/i }).click();
    await expect(page.getByText(/IN_PROGRESS|قيد المعالجة/i).first()).toBeVisible({ timeout: 15_000 });

    await logout(page);

    await login(page, AGENCY);
    await expect(page).toHaveURL(/\/tech/);
    await page.goto(`/tech/incidents/${incidentId}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(unique);

    await page.getByLabel(/new status|الحالة الجديدة/i).selectOption("CLOSED");
    await page.getByRole("button", { name: /save status|حفظ الحالة/i }).click();
    await expect(page.getByText(/CLOSED|مغلق/i).first()).toBeVisible({ timeout: 15_000 });
  });

  test("registration hub shows citizen and staff options", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/choose account|اختر نوع/i);
    await expect(page.getByRole("link", { name: /citizen|مواطن/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /staff|موظف/i })).toBeVisible();
  });

  test("admin incidents list shows filters", async ({ page }) => {
    await login(page, ADMIN);
    await expect(page).toHaveURL(/\/admin/);
    await page.goto("/admin/incidents");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByLabel(/status|الحالة/i)).toBeVisible();
  });

  test("admin SLA settings save", async ({ page }) => {
    await login(page, ADMIN);
    await expect(page).toHaveURL(/\/admin/);
    await page.goto("/admin/sla");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/SLA|اتفاقية/i);
    await page.locator("#highPriorityDays").fill("4");
    await page.getByRole("button", { name: /save settings|حفظ الإعدادات/i }).click();
    await expect(page.getByText(/saved|تم حفظ/i)).toBeVisible();
  });
});
