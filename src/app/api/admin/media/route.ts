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
    const asset = await prisma.mediaAsset.create({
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
    await writeAudit({
      actorId: session.user.id,
      action: "media.upload",
      entityType: "MediaAsset",
      entityId: asset.id,
      summary: "Image ajoutée",
    });
    return NextResponse.json({ ok: true, asset });
  } catch (error) {
    const message = error instanceof Error ? error.message : "upload_failed";
    const status = message === "UNAUTHORIZED" ? 401 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
