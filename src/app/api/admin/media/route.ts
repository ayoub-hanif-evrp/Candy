import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin/permissions";
import { processUpload } from "@/lib/media/storage";
import { writeAudit } from "@/lib/admin/audit";

export async function POST(request: Request) {
  try {
    const session = await requirePermission("media.upload");
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "missing_file" }, { status: 400 });
    }
    const processed = await processUpload(file);
    const replaceAssetId = String(form.get("replaceAssetId") ?? "");
    const previous = replaceAssetId
      ? await prisma.mediaAsset.findUnique({ where: { id: replaceAssetId } })
      : null;
    const asset = replaceAssetId
      ? await prisma.mediaAsset.update({
          where: { id: replaceAssetId },
          data: {
            storage: "local",
            originalKey: processed.originalKey,
            publicPath: processed.publicPath,
            thumbPath: processed.thumbPath,
            width: processed.width,
            height: processed.height,
            format: processed.format,
            byteSize: processed.byteSize,
            variantsJson: JSON.stringify(processed.variants),
          },
        })
      : await prisma.mediaAsset.create({
          data: {
            storage: "local",
            originalKey: processed.originalKey,
            publicPath: processed.publicPath,
            thumbPath: processed.thumbPath,
            width: processed.width,
            height: processed.height,
            format: processed.format,
            byteSize: processed.byteSize,
            variantsJson: JSON.stringify(processed.variants),
          },
        });
    if (previous?.storage === "local" && previous.originalKey !== processed.originalKey) {
      const { removeLocalAsset } = await import("@/lib/media/storage");
      await removeLocalAsset(previous.originalKey);
    }
    await writeAudit({
      actorId: session.user.id,
      action: replaceAssetId ? "media.replace" : "media.upload",
      entityType: "MediaAsset",
      entityId: asset.id,
      summary: replaceAssetId ? "Image remplacée" : "Image ajoutée à la médiathèque",
    });
    return NextResponse.json({ ok: true, asset });
  } catch (error) {
    const message = error instanceof Error ? error.message : "upload_failed";
    const status = message === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
