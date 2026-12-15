import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const artifactsDir = path.join(process.cwd(), "artifacts", "p01");

test.beforeAll(() => {
  fs.mkdirSync(artifactsDir, { recursive: true });
});

async function capture(
  page: import("@playwright/test").Page,
  name: string,
  url: string,
  size: { width: number; height: number },
) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "networkidle" });
  const file = path.join(artifactsDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  expect(fs.existsSync(file)).toBe(true);
}

test.describe("candidate screenshots", () => {
  test("home desktop/tablet/mobile FR + AR", async ({ page }) => {
    await capture(page, "home-fr-desktop-1440", "/fr", {
      width: 1440,
      height: 900,
    });
    await capture(page, "home-fr-tablet-768", "/fr", {
      width: 768,
      height: 1024,
    });
    await capture(page, "home-fr-mobile-390", "/fr", {
      width: 390,
      height: 844,
    });
    await capture(page, "home-fr-mobile-320", "/fr", {
      width: 320,
      height: 720,
    });
    await capture(page, "home-ar-desktop-1440", "/ar", {
      width: 1440,
      height: 900,
    });
    await capture(page, "home-ar-mobile-390", "/ar", {
      width: 390,
      height: 844,
    });
  });

  test("design lab", async ({ page }) => {
    await capture(page, "design-lab-fr-desktop", "/fr/design-lab", {
      width: 1440,
      height: 900,
    });
    await capture(page, "design-lab-fr-mobile", "/fr/design-lab", {
      width: 390,
      height: 844,
    });
  });

  test("scene lab closed/open/fallback", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr/scene-lab", { waitUntil: "networkidle" });
    await page.screenshot({
      path: path.join(artifactsDir, "scene-lab-closed-desktop.png"),
      fullPage: true,
    });

    await page.getByRole("button", { name: /ouvrir la boîte/i }).click();
    await expect(page.getByText(/état\s*:\s*ouverte/i)).toBeVisible();
    // Allow a short settle for GPU present even with reduced motion instant state
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(artifactsDir, "scene-lab-open-desktop.png"),
      fullPage: true,
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fr/scene-lab", { waitUntil: "networkidle" });
    await page.screenshot({
      path: path.join(artifactsDir, "scene-lab-closed-mobile.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: /ouvrir la boîte/i }).click();
    await expect(page.getByText(/état\s*:\s*ouverte/i)).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(artifactsDir, "scene-lab-open-mobile.png"),
      fullPage: true,
    });

    await page.goto("/fr/scene-lab?fallback=1", { waitUntil: "networkidle" });
    await page.screenshot({
      path: path.join(artifactsDir, "scene-lab-fallback.png"),
      fullPage: true,
    });
  });
});
