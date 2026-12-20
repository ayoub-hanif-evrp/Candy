import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "artifacts", "pdp-premium", "after");
fs.mkdirSync(outDir, { recursive: true });

const shots = [
  { name: "pdp-aker-fr-1440", url: "/fr/produits/gommage-aker-fassi", width: 1440, height: 900 },
  { name: "pdp-aker-fr-390", url: "/fr/produits/gommage-aker-fassi", width: 390, height: 844 },
  { name: "pdp-aker-ar-1440", url: "/ar/produits/gommage-aker-fassi", width: 1440, height: 900 },
  { name: "pdp-aker-ar-390", url: "/ar/produits/gommage-aker-fassi", width: 390, height: 844 },
  { name: "pdp-serum-fr-390", url: "/fr/produits/serum-huiles-naturelles", width: 390, height: 844 },
  { name: "pdp-naffa-fr-390", url: "/fr/produits/naffa-cheveux", width: 390, height: 844 },
  { name: "pack-hammam-fr-1440", url: "/fr/coffrets/coffret-hammam-marocain", width: 1440, height: 900 },
  { name: "pack-hammam-fr-390", url: "/fr/coffrets/coffret-hammam-marocain", width: 390, height: 844 },
  { name: "pack-bridal-ar-1440", url: "/ar/coffrets/coffret-mariee", width: 1440, height: 900 },
  { name: "pack-hair-fr-390", url: "/fr/coffrets/coffret-rituel-cheveux", width: 390, height: 844 },
  { name: "collection-hammam-fr-390", url: "/fr/collections/hammam", width: 390, height: 844 },
  { name: "boutique-fr-390", url: "/fr/boutique", width: 390, height: 844 },
  { name: "home-fr-1440", url: "/fr", width: 1440, height: 900 },
  { name: "pdp-aker-fr-320", url: "/fr/produits/gommage-aker-fassi", width: 320, height: 720 },
  { name: "pdp-aker-fr-768", url: "/fr/produits/gommage-aker-fassi", width: 768, height: 1024 },
  { name: "pdp-aker-fr-1920", url: "/fr/produits/gommage-aker-fassi", width: 1920, height: 1080 },
];

const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: "reduce" });
for (const shot of shots) {
  await page.setViewportSize({ width: shot.width, height: shot.height });
  await page.goto(`http://127.0.0.1:3000${shot.url}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(outDir, `${shot.name}.png`) });
  console.log("captured", shot.name);
}
await browser.close();
