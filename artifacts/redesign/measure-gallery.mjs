import { chromium } from "@playwright/test";

const pages = [
  { name: "fr-product", url: "http://127.0.0.1:3000/fr/produits/gommage-aker-fassi" },
  { name: "ar-product", url: "http://127.0.0.1:3000/ar/produits/gommage-aker-fassi" },
  { name: "fr-pack", url: "http://127.0.0.1:3000/fr/coffrets/coffret-hammam-marocain" },
  { name: "ar-pack", url: "http://127.0.0.1:3000/ar/coffrets/coffret-mariee" },
];

const browser = await chromium.launch();

async function measure(viewport, mobile) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const results = [];
  for (const item of pages) {
    await page.goto(item.url, { waitUntil: "networkidle" });
    const boxes = await page.evaluate(() => {
      const grid = document.querySelector('div.grid[dir="ltr"]');
      const gallery = grid?.children[0]?.getBoundingClientRect();
      const info = grid?.children[1]?.getBoundingClientRect();
      return {
        gallery: gallery && {
          left: gallery.left,
          right: gallery.right,
          top: gallery.top,
          bottom: gallery.bottom,
        },
        info: info && {
          left: info.left,
          right: info.right,
          top: info.top,
          bottom: info.bottom,
        },
      };
    });
    const desktopOk =
      boxes.gallery && boxes.info
        ? boxes.gallery.right < boxes.info.left
        : false;
    const mobileOk =
      boxes.gallery && boxes.info
        ? boxes.gallery.bottom <= boxes.info.top + 1
        : false;
    results.push({
      page: item.name,
      viewport: `${viewport.width}x${viewport.height}`,
      gallery: boxes.gallery,
      info: boxes.info,
      pass: mobile ? mobileOk : desktopOk,
      rule: mobile ? "gallery.bottom <= info.top" : "gallery.right < info.left",
    });
  }
  await context.close();
  return results;
}

const desktop = await measure({ width: 1440, height: 900 }, false);
const mobile = await measure({ width: 390, height: 844 }, true);
await browser.close();
console.log(JSON.stringify({ desktop, mobile }, null, 2));
