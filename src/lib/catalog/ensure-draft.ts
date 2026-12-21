import { prisma } from "@/lib/db";

/** Ensure a published item has an isolated draft revision cloned from live content. */
export async function ensureDraftRevision(itemId: string) {
  const item = await prisma.catalogItem.findUnique({ where: { id: itemId } });
  if (!item) throw new Error("NOT_FOUND");
  if (item.draftRevisionId) return item.draftRevisionId;

  const sourceId = item.publishedRevisionId;
  if (!sourceId) throw new Error("NOT_FOUND");
  const source = await prisma.catalogRevision.findUnique({
    where: { id: sourceId },
    include: { translations: true, media: true, components: true },
  });
  if (!source) throw new Error("NOT_FOUND");

  const draft = await prisma.catalogRevision.create({
    data: {
      itemId: item.id,
      revisionNumber: item.version + 1,
      status: "draft",
      slug: source.slug,
      accent: source.accent,
      translations: {
        create: source.translations.map((row) => ({
          locale: row.locale,
          name: row.name,
          publicName: row.publicName,
          shortDescription: row.shortDescription,
          details: row.details,
          texture: row.texture,
          composition: row.composition,
          usage: row.usage,
          storyHeading: row.storyHeading,
          storyBody: row.storyBody,
          seoTitle: row.seoTitle,
          seoDescription: row.seoDescription,
        })),
      },
      media: {
        create: source.media.map((row) => ({
          assetId: row.assetId,
          role: row.role,
          position: row.position,
          isCover: row.isCover,
          isHover: row.isHover,
          focalX: row.focalX,
          focalY: row.focalY,
          altFr: row.altFr,
          altAr: row.altAr,
        })),
      },
      components: {
        create: source.components.map((row) => ({
          stockUnitId: row.stockUnitId,
          quantity: row.quantity,
          position: row.position,
          isGift: row.isGift,
        })),
      },
    },
  });

  await prisma.catalogItem.update({
    where: { id: item.id },
    data: { draftRevisionId: draft.id },
  });
  return draft.id;
}
