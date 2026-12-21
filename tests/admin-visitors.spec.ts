import { expect, test } from "@playwright/test";
import { loginAsOperator } from "./admin-login";

async function todayVisitors(page: import("@playwright/test").Page, locale: "fr" | "ar") {
  const label = locale === "ar" ? "زوار اليوم" : "Visiteurs aujourd’hui";
  const card = page.locator("article").filter({ hasText: label });
  await expect(card).toBeVisible();
  const value = (await card.locator("p").nth(1).innerText()).trim();
  return Number(value);
}

test("dashboard shows daily storefront visitors in French and Arabic", async ({
  page,
}) => {
  const visit = page.waitForResponse(
    (response) =>
      response.url().includes("/api/visit") && response.request().method() === "POST",
  );
  await page.goto("/fr");
  await visit;

  await loginAsOperator(page, "fr");
  await expect(page.getByRole("heading", { name: "Visiteurs par jour" })).toBeVisible();
  const first = await todayVisitors(page, "fr");
  expect(first).toBeGreaterThanOrEqual(1);

  await page.goto("/fr/boutique");
  await page.goto("/fr/admin");
  const afterRepeat = await todayVisitors(page, "fr");
  expect(afterRepeat).toBe(first);

  await page.goto("/ar/admin");
  await expect(page.getByRole("heading", { name: "لوحة التحكم" })).toBeVisible();
  await expect(page.getByText("الزوار حسب اليوم")).toBeVisible();
  const arabic = await todayVisitors(page, "ar");
  expect(arabic).toBe(first);
});
