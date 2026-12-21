import { expect, type Page } from "@playwright/test";

export async function loginAsOperator(page: Page, locale: "fr" | "ar" = "fr") {
  await page.goto(`/${locale}/admin/login`);
  await page.getByLabel(locale === "ar" ? "البريد" : "E-mail").fill("ops@candy.local");
  await page
    .getByLabel(locale === "ar" ? "كلمة المرور" : "Mot de passe")
    .fill("change-me-ops");
  await Promise.all([
    page.waitForURL((url) => url.pathname === `/${locale}/admin`, { timeout: 20_000 }),
    page
      .getByRole("button", { name: locale === "ar" ? "تسجيل الدخول" : "Se connecter" })
      .click(),
  ]);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    locale === "ar" ? "لوحة التحكم" : "Tableau de bord",
  );
}
