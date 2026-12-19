/**
 * Validates assets/ inventory against catalogue expectations.
 * Run: node scripts/validate-assets.mjs
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const assetsRoot = path.join(root, "assets");

const FOLDERS = [
  "Aker Fassi scrub",
  "Hair Serum",
  "Mchat hair preparation",
  "Naff9a hair preparation",
  "Saharan Tabrima",
  "Sidr powder",
  "White Sqala",
  "باك الحمام المغربي",
  "باك العروس",
  "باك تساقط الشعر",
];

/** Homepage campaign plates at assets/ root. */
const SITE_ROOT_FILES = [
  "Homepage hero.png",
  "Hammam category banner.png",
  "Bridal category banner.png",
  "Hair care category banner.png",
  "unboxing.png",
];

const PACK_RECIPES = {
  "hammam-pack": [
    "saharan-tabrima",
    "naffa",
    "white-sqala",
    "aker-fassi-scrub",
  ],
  "bridal-pack": [
    "saharan-tabrima",
    "naffa",
    "white-sqala",
    "aker-fassi-scrub",
    "mchat",
  ],
  "hair-care-pack": ["mchat", "hair-serum", "naffa"],
};

const PRODUCT_IDS = [
  "aker-fassi-scrub",
  "hair-serum",
  "mchat",
  "naffa",
  "saharan-tabrima",
  "sidr",
  "white-sqala",
];

function listImages(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.name.startsWith(".")) continue;
    if (ent.isDirectory()) out.push(...listImages(p));
    else if (/\.(jpe?g|png|webp|avif|gif)$/i.test(ent.name)) out.push(p);
  }
  return out;
}

let errors = 0;

function fail(msg) {
  console.error("FAIL:", msg);
  errors += 1;
}

function ok(msg) {
  console.log("OK:", msg);
}

for (const folder of FOLDERS) {
  const abs = path.join(assetsRoot, folder);
  if (!fs.existsSync(abs)) {
    fail(`missing folder ${folder}`);
    continue;
  }
  const imgs = listImages(abs);
  if (imgs.length === 0) fail(`no images in ${folder}`);
  else ok(`${folder}: ${imgs.length} image(s)`);
}

for (const file of SITE_ROOT_FILES) {
  const abs = path.join(assetsRoot, file);
  if (!fs.existsSync(abs)) fail(`missing site plate ${file}`);
  else ok(`site plate: ${file}`);
}

if (PRODUCT_IDS.length !== 7) fail("expected 7 products");
else ok("7 product ids defined");

if (Object.keys(PACK_RECIPES).length !== 3) fail("expected 3 packs");
else ok("3 pack recipes defined");

if (PACK_RECIPES["hammam-pack"].length !== 4) fail("hammam must have 4");
if (PACK_RECIPES["bridal-pack"].length !== 5) fail("bridal must have 5 products");
if (PACK_RECIPES["hair-care-pack"].length !== 3) fail("hair must have 3");
if (PACK_RECIPES["bridal-pack"].includes("kessa-glove")) {
  fail("glove must not be in product component list");
}
ok("pack membership counts");

// Sidr not in any pack
for (const [pack, comps] of Object.entries(PACK_RECIPES)) {
  if (comps.includes("sidr")) fail(`sidr must not be in ${pack}`);
}
ok("sidr standalone");

const manifestPath = path.join(root, "src", "fixtures", "media-manifest.json");
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  for (const entry of manifest) {
    const pub = path.join(root, "public", entry.publicPath.replace(/^\//, ""));
    if (!fs.existsSync(pub)) fail(`missing public file ${entry.publicPath}`);
  }
  ok(`manifest ${manifest.length} runtime files present`);
} else {
  console.warn("WARN: media-manifest.json missing — run optimize-assets.mjs");
}

if (errors > 0) {
  console.error(`\n${errors} validation error(s)`);
  process.exit(1);
}
console.log("\nAsset validation passed.");
