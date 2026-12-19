import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "artifacts", "redesign");
fs.mkdirSync(outDir, { recursive: true });

const shots = [
  { name: "home-fr-desktop-1440", url: "/fr", width: 1440, height: 900 },
  { name: "home-fr-desktop-1440-full", url: "/fr", width: 1440, height: 900, fullPage: true },
  { name: "home-fr-mobile-390", url: "/fr", width: 390, height: 844 },
  { name: "home-fr-mobile-390-full", url: "/fr", width: 390, height: 844, fullPage: true },
  { name: "home-ar-desktop-1440", url: "/ar", width: 1440, height: 900 },
  { name: "home-ar-mobile-390", url: "/ar", width: 390, height: 844 },
  { name: "boutique-fr-desktop-1440", url: "/fr/boutique", width: 1440, height: 900 },
  { name: "boutique-fr-mobile-390", url: "/fr/boutique", width: 390, height: 844 },
  { name: "collection-hammam-fr-desktop-1440", url: "/fr/collections/hammam", width: 1440, height: 900 },
  { name: "collection-hammam-fr-mobile-390", url: "/fr/collections/hammam", width: 390, height: 844 },
  { name: "pdp-fr-desktop-1440", url: "/fr/produits/gommage-aker-fassi", width: 1440, height: 900 },
  { name: "pdp-fr-mobile-390", url: "/fr/produits/gommage-aker-fassi", width: 390, height: 844 },
  { name: "pdp-ar-desktop-1440", url: "/ar/produits/gommage-aker-fassi", width: 1440, height: 900 },
  { name: "pdp-ar-mobile-390", url: "/ar/produits/gommage-aker-fassi", width: 390, height: 844 },
  { name: "pack-hammam-fr-desktop-1440", url: "/fr/coffrets/coffret-hammam-marocain", width: 1440, height: 900 },
  { name: "pack-hammam-fr-mobile-390", url: "/fr/coffrets/coffret-hammam-marocain", width: 390, height: 844 },
  { name: "pack-bridal-ar-desktop-1440", url: "/ar/coffrets/coffret-mariee", width: 1440, height: 900 },
  { name: "cart-fr-empty-desktop-1440", url: "/fr/panier", width: 1440, height: 900 },
  { name: "checkout-fr-empty-desktop-1440", url: "/fr/commande", width: 1440, height: 900 },
];

const browser = await chromium.launch();
const context = await browser.newContext({
  locale: "fr-FR",
  reducedMotion: "reduce",
});
const page = await context.newPage();

for (const shot of shots) {
  await page.setViewportSize({ width: shot.width, height: shot.height });
  await page.goto(`http://127.0.0.1:3000${shot.url}`, { waitUntil: "networkidle" });
  await page.screenshot({
    path: path.join(outDir, `${shot.name}.png`),
    fullPage: Boolean(shot.fullPage),
  });
  console.log("captured", shot.name);
}

await browser.close();
