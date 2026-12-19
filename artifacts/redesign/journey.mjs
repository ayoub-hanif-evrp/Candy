import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "artifacts", "redesign");
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "fr-FR",
  reducedMotion: "reduce",
});
const page = await context.newPage();

await page.goto("http://127.0.0.1:3000/fr/produits/gommage-aker-fassi", {
  waitUntil: "networkidle",
});
await page.getByRole("button", { name: /augmenter/i }).click();
await page.getByRole("button", { name: /ajouter au panier/i }).click();
await page.getByRole("link", { name: /voir le panier/i }).click();
await page.waitForURL("**/panier");
await page.waitForTimeout(600);
await page.screenshot({
  path: path.join(outDir, "cart-fr-filled-desktop.png"),
  fullPage: false,
});

const cartText = await page.locator("main").innerText();

await page.getByRole("link", { name: /passer la commande/i }).click();
await page.waitForURL("**/commande");
await page.screenshot({
  path: path.join(outDir, "checkout-fr-desktop.png"),
  fullPage: false,
});
await page.getByRole("button", { name: /envoyer ma demande/i }).click();
await page.waitForTimeout(400);
await page.screenshot({
  path: path.join(outDir, "checkout-fr-validation.png"),
  fullPage: false,
});
const checkoutText = await page.locator("main").innerText();

await browser.close();
console.log(
  JSON.stringify(
    {
      cartHasQty2: /2/.test(cartText),
      cartHas190: /190/.test(cartText),
      cartSnippet: cartText.slice(0, 800),
      checkoutHasNameError: /nom complet/i.test(checkoutText),
      checkoutSnippet: checkoutText.slice(0, 900),
    },
    null,
    2,
  ),
);
