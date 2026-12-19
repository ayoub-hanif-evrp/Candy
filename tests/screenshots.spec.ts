import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const p01Dir = path.join(process.cwd(), "artifacts", "p01");
const p02Dir = path.join(process.cwd(), "artifacts", "p02");

test.beforeAll(() => {
  fs.mkdirSync(p01Dir, { recursive: true });
  fs.mkdirSync(p02Dir, { recursive: true });
});

async function capture(
  page: import("@playwright/test").Page,
  dir: string,
  name: string,
  url: string,
  size: { width: number; height: number },
) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "networkidle" });
  const file = path.join(dir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  expect(fs.existsSync(file)).toBe(true);
}

test.describe("candidate screenshots", () => {
  test("home desktop/tablet/mobile FR + AR", async ({ page }) => {
    await capture(page, p02Dir, "home-fr-desktop-1440", "/fr", {
      width: 1440,
      height: 900,
    });
    await capture(page, p02Dir, "home-fr-tablet-768", "/fr", {
      width: 768,
      height: 1024,
    });
    await capture(page, p02Dir, "home-fr-mobile-390", "/fr", {
      width: 390,
      height: 844,
    });
    await capture(page, p02Dir, "home-fr-mobile-320", "/fr", {
      width: 320,
      height: 720,
    });
    await capture(page, p02Dir, "home-ar-desktop-1440", "/ar", {
      width: 1440,
      height: 900,
    });
    await capture(page, p02Dir, "home-ar-mobile-390", "/ar", {
      width: 390,
      height: 844,
    });
  });

  test("homepage hero and packs detail", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr", { waitUntil: "networkidle" });
    await page.screenshot({
      path: path.join(p02Dir, "home-fr-hero-viewport.png"),
      fullPage: false,
    });
    await page.locator("#coffrets").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(p02Dir, "home-fr-packs-section.png"),
      fullPage: false,
    });
    await page.locator("#unboxing").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(p02Dir, "home-fr-unboxing-section.png"),
      fullPage: false,
    });
  });

  test("design lab", async ({ page }) => {
    await capture(page, p01Dir, "design-lab-fr-desktop", "/fr/design-lab", {
      width: 1440,
      height: 900,
    });
    await capture(page, p01Dir, "design-lab-fr-mobile", "/fr/design-lab", {
      width: 390,
      height: 844,
    });
  });

});
