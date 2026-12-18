/**
 * Reads assets/ (read-only) and writes optimized WebP derivatives under public/images/.
 * Run: node scripts/optimize-assets.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const assetsRoot = path.join(root, "assets");

/** @type {Array<{ id: string; kind: 'product'|'pack'; roles: Record<string, string> }>} */
const SELECTIONS = [
  {
    id: "aker-fassi-scrub",
    kind: "product",
    roles: {
      primary: "Aker Fassi scrub/Sealed burgundy scrub in amber jar-1.png",
      contents: "Aker Fassi scrub/Open Aker Fassi scrub jar-2.png",
    },
  },
  {
    id: "hair-serum",
    kind: "product",
    roles: {
      primary: "Hair Serum/CANDY Amber Hair Serum Bottle.png",
      alternate: "Hair Serum/Candy Hair Serum with Golden Droplets.png",
    },
  },
  {
    id: "mchat",
    kind: "product",
    roles: {
      primary: "Mchat hair preparation/CANDY TR09 Indian mashat herbal jar-1.png",
      contents: "Mchat hair preparation/Opened TR09 Candy Mashat powder jar-2.png",
    },
  },
  {
    id: "naffa",
    kind: "product",
    roles: {
      primary: "Naffa hair preparation/Sealed amber jar with Arabic label.png",
    },
  },
  {
    id: "saharan-tabrima",
    kind: "product",
    roles: {
      primary: "Saharan Tabrima/Sealed Saharan Tabrima Amber Jar-1.png",
      contents: "Saharan Tabrima/Open Tabrima Jar with Golden Powder-2.png",
    },
  },
  {
    id: "sidr",
    kind: "product",
    roles: {
      primary: "Sidr powder/Sealed amber jar of sidr powder-3.png",
      contents: "Sidr powder/Open Sidr Powder Jar with Wooden Spoon-4.png",
    },
  },
  {
    id: "white-sqala",
    kind: "product",
    roles: {
      primary: "White Sqala/Sealed CANDY White Sqala jar-1.png",
      contents: "White Sqala/Opened White Sqala Jar with Ivory Powder-2.png",
    },
  },
  {
    id: "bridal-pack",
    kind: "pack",
    roles: {
      closed: "باك العروس/Moroccan Beauty Box with Kessa Mitt-2.png",
      open: "باك العروس/Moroccan bridal gift box with kessa-1.png",
      unboxed: "باك العروس/CANDY Moroccan skincare unboxing with mitt-3.png",
      editorial: "باك العروس/Moroccan Bridal Ritual in Sunlit Riad-4.png",
    },
  },
  {
    id: "hammam-pack",
    kind: "pack",
    roles: {
      closed: "باك الحمام المغربي/CANDY Moroccan hammam gift set-2.png",
      open: "باك الحمام المغربي/Burgundy hammam box with four jars-1.png",
    },
  },
  {
    id: "hair-care-pack",
    kind: "pack",
    roles: {
      open: "باك تساقط الشعر/Open olive Moroccan hair care gift box-1.png",
      closed: "باك تساقط الشعر/Candy Hair Care Trio in Olive Box-2.png",
      editorial: "باك تساقط الشعر/Moroccan Riad Hair Serum Ritual.png",
    },
  },
];

/** Homepage campaign plates (root of assets/). */
const SITE_SELECTIONS = [
  {
    id: "home-hero",
    source: "Homepage hero.png",
    width: 1800,
  },
  {
    id: "category-hammam",
    source: "Hammam category banner.png",
    width: 1400,
  },
  {
    id: "category-bridal",
    source: "Bridal category banner.png",
    width: 1400,
  },
  {
    id: "category-hair",
    source: "Hair care category banner.png",
    width: 1400,
  },
  {
    id: "unboxing-lifestyle",
    source: "unboxing.png",
    width: 1600,
  },
];

const widths = {
  hero: 1600,
  pack: 1200,
  product: 900,
  thumb: 480,
};

async function ensureDir(dir) {
  await fs.promises.mkdir(dir, { recursive: true });
}

async function writeWebp(sourceAbs, destAbs, width) {
  const image = sharp(sourceAbs);
  const meta = await image.metadata();
  await ensureDir(path.dirname(destAbs));
  const info = await image
    .rotate()
    .resize({
      width,
      withoutEnlargement: true,
      fit: "inside",
    })
    .webp({ quality: 78, effort: 4 })
    .toFile(destAbs);
  return {
    width: info.width,
    height: info.height,
    sourceWidth: meta.width ?? info.width,
    sourceHeight: meta.height ?? info.height,
  };
}

async function main() {
  const manifest = [];

  for (const entry of SELECTIONS) {
    const folder = entry.kind === "pack" ? "packs" : "products";
    for (const [role, rel] of Object.entries(entry.roles)) {
      const sourceAbs = path.join(assetsRoot, ...rel.split("/"));
      if (!fs.existsSync(sourceAbs)) {
        console.error("MISSING", rel);
        process.exitCode = 1;
        continue;
      }

      const baseName = `${entry.id}-${role}`;
      const publicRel = path
        .join("images", folder, entry.id, `${baseName}.webp`)
        .replaceAll("\\", "/");
      const destAbs = path.join(root, "public", publicRel);

      const sizeKey =
        role === "editorial" || role === "closed" || role === "open"
          ? entry.kind === "pack"
            ? "pack"
            : "product"
          : entry.kind === "pack"
            ? "pack"
            : "product";
      const width =
        entry.id === "bridal-pack" && (role === "closed" || role === "open")
          ? widths.hero
          : widths[sizeKey];

      const dims = await writeWebp(sourceAbs, destAbs, width);

      // Smaller thumbnail for grids
      const thumbRel = path
        .join("images", folder, entry.id, `${baseName}-thumb.webp`)
        .replaceAll("\\", "/");
      const thumbAbs = path.join(root, "public", thumbRel);
      const thumbDims = await writeWebp(sourceAbs, thumbAbs, widths.thumb);

      manifest.push({
        id: `${entry.id}:${role}`,
        entityId: entry.id,
        kind: entry.kind,
        role,
        sourcePath: `assets/${rel}`,
        publicPath: `/${publicRel}`,
        thumbPath: `/${thumbRel}`,
        width: dims.width,
        height: dims.height,
        thumbWidth: thumbDims.width,
        thumbHeight: thumbDims.height,
      });

      console.log("wrote", publicRel, `${dims.width}x${dims.height}`);
    }
  }

  for (const entry of SITE_SELECTIONS) {
    const sourceAbs = path.join(assetsRoot, entry.source);
    if (!fs.existsSync(sourceAbs)) {
      console.error("MISSING site asset", entry.source);
      process.exitCode = 1;
      continue;
    }
    const publicRel = path
      .join("images", "site", `${entry.id}.webp`)
      .replaceAll("\\", "/");
    const thumbRel = path
      .join("images", "site", `${entry.id}-thumb.webp`)
      .replaceAll("\\", "/");
    const dims = await writeWebp(
      sourceAbs,
      path.join(root, "public", publicRel),
      entry.width,
    );
    const thumbDims = await writeWebp(
      sourceAbs,
      path.join(root, "public", thumbRel),
      widths.thumb,
    );
    manifest.push({
      id: `site:${entry.id}`,
      entityId: entry.id,
      kind: "site",
      role: "campaign",
      sourcePath: `assets/${entry.source}`,
      publicPath: `/${publicRel}`,
      thumbPath: `/${thumbRel}`,
      width: dims.width,
      height: dims.height,
      thumbWidth: thumbDims.width,
      thumbHeight: thumbDims.height,
    });
    console.log("wrote", publicRel, `${dims.width}x${dims.height}`);
  }

  const manifestPath = path.join(root, "src", "fixtures", "media-manifest.json");
  await ensureDir(path.dirname(manifestPath));
  await fs.promises.writeFile(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  console.log("manifest", manifestPath, "entries", manifest.length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
