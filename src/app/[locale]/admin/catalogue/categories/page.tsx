import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import {
  createCategoryAction,
  moveCategoryAction,
  renameCategoryAction,
  toggleCategoryAction,
} from "@/app/[locale]/admin/catalog-actions";

export default async function AdminCategoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const categories = await prisma.category.findMany({
    include: {
      translations: true,
      items: { include: { item: true } },
      _count: { select: { items: true } },
    },
    orderBy: { sortOrder: "asc" },
  });
  const active = categories.filter((category) => category.lifecycle !== "archived");

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("categories")}</h1>
      <form
        action={createCategoryAction}
        className="grid gap-3 rounded-[0.75rem] bg-surface p-4 hairline md:grid-cols-2"
      >
        <input type="hidden" name="locale" value={locale} />
        <input
          name="nameFr"
          required
          placeholder={t("categoryNameFr")}
          aria-label={t("categoryNameFr")}
          className="rounded border border-border px-3 py-2 text-sm"
        />
        <input
          name="nameAr"
          required
          placeholder={t("categoryNameAr")}
          aria-label={t("categoryNameAr")}
          className="rounded border border-border px-3 py-2 text-sm"
        />
        <input
          name="slug"
          placeholder={t("slug")}
          className="rounded border border-border px-3 py-2 text-sm"
        />
        <input
          name="descriptionFr"
          placeholder={t("shortFr")}
          className="rounded border border-border px-3 py-2 text-sm"
        />
        <input
          name="descriptionAr"
          placeholder={t("shortAr")}
          className="rounded border border-border px-3 py-2 text-sm"
        />
        <button className="min-h-11 rounded bg-brand px-4 text-sm text-surface">
          {t("createCategory")}
        </button>
      </form>
      <ul className="space-y-3">
        {categories.map((category) => {
          const fr = category.translations.find((row) => row.locale === "fr");
          const ar = category.translations.find((row) => row.locale === "ar");
          return (
            <li key={category.id} className="space-y-3 rounded-[0.75rem] bg-surface p-4 hairline">
              <form action={renameCategoryAction} className="grid gap-2 md:grid-cols-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={category.id} />
                <input
                  name="nameFr"
                  defaultValue={fr?.name ?? ""}
                  className="rounded border border-border px-2 py-1 text-sm"
                />
                <input
                  name="nameAr"
                  defaultValue={ar?.name ?? ""}
                  dir="rtl"
                  className="rounded border border-border px-2 py-1 text-sm"
                />
                <input
                  name="descriptionFr"
                  defaultValue={fr?.description ?? ""}
                  className="rounded border border-border px-2 py-1 text-sm"
                />
                <input
                  name="descriptionAr"
                  defaultValue={ar?.description ?? ""}
                  dir="rtl"
                  className="rounded border border-border px-2 py-1 text-sm"
                />
                <button className="text-sm text-brand">{t("save")}</button>
              </form>
              <p className="text-sm text-muted">
                {category.slug} · {t("productCount")}: {category._count.items} · {t(category.lifecycle)}
              </p>
              {category._count.items > 0 ? (
                <p className="text-sm text-muted">
                  {t("categoryImpact")}: {category.items.map((row) => row.item.sku).join(", ")}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2 text-sm">
                <form action={moveCategoryAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={category.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button>{t("moveUp")}</button>
                </form>
                <form action={moveCategoryAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={category.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button>{t("moveDown")}</button>
                </form>
                <form action={toggleCategoryAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={category.id} />
                  <input type="hidden" name="field" value="nav" />
                  <button>{category.navVisible ? t("hideNav") : t("showNav")}</button>
                </form>
                <form action={toggleCategoryAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={category.id} />
                  <input type="hidden" name="field" value="hide" />
                  <button>
                    {category.lifecycle === "published" ? t("hideCatalog") : t("show")}
                  </button>
                </form>
                {category.lifecycle === "archived" ? (
                  <form action={toggleCategoryAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={category.id} />
                    <input type="hidden" name="field" value="restore" />
                    <button>{t("restore")}</button>
                  </form>
                ) : (
                  <form action={toggleCategoryAction} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={category.id} />
                    <input type="hidden" name="field" value="archive" />
                    {category._count.items > 0 ? (
                      <select
                        name="reassignTo"
                        required
                        className="rounded border border-border px-2 py-1 text-sm"
                      >
                        <option value="">{t("reassignTo")}</option>
                        {active
                          .filter((row) => row.id !== category.id)
                          .map((row) => (
                            <option key={row.id} value={row.id}>
                              {row.translations.find((item) => item.locale === locale)?.name}
                            </option>
                          ))}
                      </select>
                    ) : null}
                    <button>{t("archive")}</button>
                  </form>
                )}
              </div>
            </li>
          );
        })}
        {categories.length === 0 ? (
          <li className="text-sm text-muted">{t("emptyCategories")}</li>
        ) : null}
      </ul>
    </div>
  );
}
