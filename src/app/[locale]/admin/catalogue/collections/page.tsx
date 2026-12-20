import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import {
  createCollectionAction,
  moveCollectionAction,
  toggleCollectionAction,
} from "@/app/[locale]/admin/catalog-actions";

export default async function AdminCollectionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const collections = await prisma.collection.findMany({
    include: {
      translations: true,
      _count: { select: { entries: true } },
    },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("collections")}</h1>
      <form
        action={createCollectionAction}
        className="grid gap-3 rounded-[0.75rem] bg-surface p-4 hairline md:grid-cols-4"
      >
        <input type="hidden" name="locale" value={locale} />
        <input
          name="nameFr"
          required
          placeholder={t("categoryNameFr")}
          className="rounded border border-border px-3 py-2 text-sm"
        />
        <input
          name="nameAr"
          required
          placeholder={t("categoryNameAr")}
          className="rounded border border-border px-3 py-2 text-sm"
        />
        <input
          name="slug"
          placeholder={t("slug")}
          className="rounded border border-border px-3 py-2 text-sm"
        />
        <button className="min-h-11 rounded bg-brand px-4 text-sm text-surface">
          {t("createCollection")}
        </button>
      </form>
      <ul className="space-y-3">
        {collections.map((collection) => {
          const fr = collection.translations.find((row) => row.locale === "fr")?.name ?? "";
          return (
            <li key={collection.id} className="space-y-3 rounded-[0.75rem] bg-surface p-4 hairline">
              <Link
                href={`/admin/catalogue/collections/${collection.id}`}
                className="font-medium text-espresso no-underline"
              >
                {fr}
              </Link>
              <p className="text-sm text-muted">
                /collections/{collection.slug} · {t("productCount")}: {collection._count.entries} ·{" "}
                {t(collection.lifecycle)}
              </p>
              <div className="flex flex-wrap gap-2 text-sm">
                <form action={moveCollectionAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={collection.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button>{t("moveUp")}</button>
                </form>
                <form action={moveCollectionAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={collection.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button>{t("moveDown")}</button>
                </form>
                <form action={toggleCollectionAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={collection.id} />
                  <input type="hidden" name="field" value="hide" />
                  <button>
                    {collection.lifecycle === "published" ? t("hideCatalog") : t("show")}
                  </button>
                </form>
                {collection.lifecycle === "archived" ? (
                  <form action={toggleCollectionAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={collection.id} />
                    <input type="hidden" name="field" value="restore" />
                    <button>{t("restore")}</button>
                  </form>
                ) : (
                  <form action={toggleCollectionAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={collection.id} />
                    <input type="hidden" name="field" value="archive" />
                    <button>{t("archive")}</button>
                  </form>
                )}
              </div>
            </li>
          );
        })}
        {collections.length === 0 ? (
          <li className="text-sm text-muted">{t("emptyCollections")}</li>
        ) : null}
      </ul>
    </div>
  );
}
