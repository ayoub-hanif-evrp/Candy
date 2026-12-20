import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const base = process.env.NAV_BASE_URL ?? "http://127.0.0.1:3001";
const outFile = path.join(
  process.cwd(),
  "artifacts",
  "pdp-premium",
  "nav-metrics.json",
);

const journeys = [
  {
    name: "home-to-product",
    start: "/fr",
    click: { role: "link", name: /Gommage à l'Aker Fassi/i },
    heading: /Gommage à l'Aker Fassi/i,
  },
  {
    name: "boutique-to-product",
    start: "/fr/boutique",
    click: { role: "link", name: /Gommage à l'Aker Fassi/i },
    heading: /Gommage à l'Aker Fassi/i,
  },
  {
    name: "product-to-related",
    start: "/fr/produits/gommage-aker-fassi",
    click: { role: "link", name: /Tabrima sahraouie/i },
    heading: /Tabrima sahraouie/i,
  },
  {
    name: "product-to-pack",
    start: "/fr/produits/gommage-aker-fassi",
    click: { role: "link", name: /Coffret Hammam marocain/i },
    heading: /Coffret Hammam marocain/i,
  },
  {
    name: "pack-to-included",
    start: "/fr/coffrets/coffret-hammam-marocain",
    click: { role: "link", name: /Gommage à l'Aker Fassi/i },
    heading: /Gommage à l'Aker Fassi/i,
  },
];

async function measure(page, journey, cacheMode) {
  await page.goto(`${base}${journey.start}`, { waitUntil: "networkidle" });
  const transferStart = await page.evaluate(
    () => performance.getEntriesByType("resource").length,
  );
  const started = Date.now();
  const clickTarget = page.getByRole(journey.click.role, {
    name: journey.click.name,
  }).first();
  await clickTarget.click();

  const heading = page.getByRole("heading", { level: 1, name: journey.heading });
  await heading.waitFor({ state: "visible", timeout: 15000 });
  const headingMs = Date.now() - started;

  await page.waitForFunction(() => {
    const img = document.querySelector("[data-testid='gallery-image'] img");
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
  const imageMs = Date.now() - started;

  const add = page.getByTestId("add-to-bag");
  await add.waitFor({ state: "visible", timeout: 15000 });
  const purchaseMs = Date.now() - started;

  const metrics = await page.evaluate((beforeCount) => {
    const resources = performance.getEntriesByType("resource").slice(beforeCount);
    const transfer = resources.reduce(
      (sum, entry) => sum + (entry.transferSize || 0),
      0,
    );
    const cls = performance
      .getEntriesByType("layout-shift")
      .filter((entry) => !entry.hadRecentInput)
      .reduce((sum, entry) => sum + entry.value, 0);
    return { transfer, cls: Number(cls.toFixed(4)), resources: resources.length };
  }, transferStart);

  return {
    journey: journey.name,
    cacheMode,
    headingMs,
    imageMs,
    purchaseMs,
    ...metrics,
  };
}

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
await context.addInitScript(() => {
  window.__cls = 0;
});

const page = await context.newPage();
const results = [];

for (const journey of journeys) {
  results.push(await measure(page, journey, "cold"));
  results.push(await measure(page, journey, "warm"));
}

await page.goto(`${base}/fr/produits/gommage-aker-fassi`, {
  waitUntil: "networkidle",
});
await page.getByRole("link", { name: /Tabrima sahraouie/i }).first().click();
await page.getByRole("heading", { level: 1, name: /Tabrima sahraouie/i }).waitFor();
const backStarted = Date.now();
await page.goBack();
await page
  .getByRole("heading", { level: 1, name: /Gommage à l'Aker Fassi/i })
  .waitFor();
results.push({
  journey: "back-navigation",
  cacheMode: "warm",
  headingMs: Date.now() - backStarted,
});

await browser.close();
fs.writeFileSync(outFile, JSON.stringify({ base, results }, null, 2));
console.log(JSON.stringify({ base, results }, null, 2));
