import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { saveCollectionAction } from "@/app/[locale]/admin/catalog-actions";
import { Link } from "@/i18n/navigation";

export default async function AdminCollectionEditorPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const collection = await prisma.collection.findUnique({
    where: { id },
    include: {
      translations: true,
      entries: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!collection) notFound();
  const packs = await prisma.catalogItem.findMany({
    where: { kind: "pack", lifecycle: { not: "archived" } },
    include: {
      revisions: { include: { translations: true }, orderBy: { revisionNumber: "desc" }, take: 1 },
    },
  });
  const fr = collection.translations.find((row) => row.locale === "fr");
  const ar = collection.translations.find((row) => row.locale === "ar");

  return (
    <div className="space-y-6">
      <Link href="/admin/catalogue/collections" className="text-sm text-brand no-underline">
        {t("back")}
      </Link>
      <h1 className="font-display text-3xl">{fr?.name}</h1>
      <p className="text-sm text-muted">/collections/{collection.slug}</p>
      <form action={saveCollectionAction} className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="id" value={collection.id} />
        <label className="block text-sm">
          {t("nameFr")}
          <input
            name="nameFr"
            defaultValue={fr?.name ?? ""}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("nameAr")}
          <input
            name="nameAr"
            defaultValue={ar?.name ?? ""}
            dir="rtl"
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("shortFr")}
          <textarea
            name="descriptionFr"
            defaultValue={fr?.description ?? ""}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("shortAr")}
          <textarea
            name="descriptionAr"
            defaultValue={ar?.description ?? ""}
            dir="rtl"
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("featuredPack")}
          <select
            name="featuredPackId"
            defaultValue={collection.featuredPackId ?? ""}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          >
            <option value="">{t("none")}</option>
            {packs.map((pack) => (
              <option key={pack.id} value={pack.id}>
                {pack.revisions[0]?.translations.find((row) => row.locale === locale)?.name ??
                  pack.id}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {t("collectionItems")}
          <input
            name="itemIds"
            defaultValue={collection.entries.map((entry) => entry.itemId).join(", ")}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="navVisible" defaultChecked={collection.navVisible} />
          {t("navVisible")}
        </label>
        <button className="min-h-11 rounded bg-brand px-4 text-sm text-surface">{t("save")}</button>
      </form>
    </div>
  );
}
