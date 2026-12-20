import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_PIXELS = 40_000_000;
const ALLOWED = new Set(["jpeg", "png", "webp"]);

export function mediaRoot() {
  const configured = process.env.CANDY_MEDIA_ROOT;
  if (configured) {
    return path.resolve(/* turbopackIgnore: true */ configured);
  }
  return path.join(process.cwd(), "storage", "media");
}

export async function processUpload(file: File) {
  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new Error("FILE_TOO_LARGE");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const image = sharp(buffer, { failOn: "error", limitInputPixels: MAX_PIXELS }).rotate();
  const metadata = await image.metadata();
  if (!metadata.format || !ALLOWED.has(metadata.format)) {
    throw new Error("UNSUPPORTED_FILE");
  }
  if (!metadata.width || !metadata.height) {
    throw new Error("INVALID_IMAGE");
  }

  const id = randomUUID();
  const root = mediaRoot();
  await mkdir(root, { recursive: true });
  const displayName = `${id}.webp`;
  const thumbName = `${id}-thumb.webp`;
  const display = await image
    .clone()
    .resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  const thumb = await image
    .clone()
    .resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();

  await writeFile(path.join(root, displayName), display);
  await writeFile(path.join(root, thumbName), thumb);

  return {
    originalKey: displayName,
    publicPath: `/media/${displayName}`,
    thumbPath: `/media/${thumbName}`,
    width: metadata.width,
    height: metadata.height,
    format: "webp",
    byteSize: display.byteLength,
    variants: [
      { path: `/media/${thumbName}`, role: "thumb" },
      { path: `/media/${displayName}`, role: "display" },
    ],
  };
}

export async function removeLocalAsset(originalKey: string) {
  const root = mediaRoot();
  const base = originalKey.replace(/\.webp$/, "");
  await Promise.allSettled([
    unlink(path.join(root, `${base}.webp`)),
    unlink(path.join(root, `${base}-thumb.webp`)),
  ]);
}
