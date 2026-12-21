import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import {
  createCategoryAction,
  moveCategoryAction,
  renameCategoryAction,
  toggleCategoryAction,
} from "@/app/[locale]/admin/catalog-actions";
import { CategoryDialog } from "@/components/admin/CategoryDialog";
import { CategoryVisibilitySwitch } from "@/components/admin/CategoryVisibilitySwitch";
import { RowMenu } from "@/components/admin/CatalogListTools";
import type { AppLocale } from "@/i18n/routing";

export default async function AdminCategoriesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ archived?: string }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const showArchived = query.archived === "1";
  const categories = await prisma.category.findMany({
    where: showArchived ? { lifecycle: "archived" } : { lifecycle: { not: "archived" } },
    include: {
      translations: true,
      items: { include: { item: { include: { revisions: { include: { translations: true }, take: 1, orderBy: { revisionNumber: "desc" } } } } } },
      _count: { select: { items: true } },
    },
    orderBy: { sortOrder: "asc" },
  });
  const active = await prisma.category.findMany({
    where: { lifecycle: { not: "archived" } },
    include: { translations: true },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl">{t("categories")}</h1>
        <CategoryDialog
          trigger={t("newCategory")}
          title={t("newCategory")}
          action={createCategoryAction}
          locale={locale}
          labels={{
            nameFr: t("categoryNameFr"),
            nameAr: t("categoryNameAr"),
            save: t("save"),
            cancel: t("cancel"),
          }}
        />
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/admin/catalogue/collections" className="text-muted no-underline hover:text-brand">
          {t("collections")}
        </Link>
        <Link
          href={showArchived ? "/admin/catalogue/categories" : "/admin/catalogue/categories?archived=1"}
          className="text-muted no-underline hover:text-brand"
        >
          {showArchived ? t("showCurrent") : t("showArchived")}
        </Link>
      </div>
      <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
        {categories.map((category) => {
          const name =
            category.translations.find((row) => row.locale === locale)?.name ?? category.slug;
          const fr = category.translations.find((row) => row.locale === "fr")?.name ?? "";
          const ar = category.translations.find((row) => row.locale === "ar")?.name ?? "";
          return (
            <li key={category.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{name}</p>
                <p className="text-sm text-muted">
                  <Link
                    href={`/admin/catalogue/produits?category=${category.id}`}
                    className="text-espresso underline-offset-2 hover:underline"
                  >
                    {t("productCount")}: {category._count.items}
                  </Link>
                  {" · "}
                  {category.lifecycle === "published" && category.navVisible
                    ? t("visible")
                    : t("hidden")}
                </p>
              </div>
              {category.lifecycle !== "archived" ? (
                <CategoryVisibilitySwitch
                  action={toggleCategoryAction}
                  locale={locale}
                  id={category.id}
                  checked={category.lifecycle === "published" && category.navVisible}
                  label={t("visible")}
                />
              ) : null}
              <RowMenu label={t("action")}>
                <div className="px-2 py-1">
                  <CategoryDialog
                    trigger={t("edit")}
                    title={t("edit")}
                    action={renameCategoryAction}
                    locale={locale}
                    id={category.id}
                    nameFr={fr}
                    nameAr={ar}
                    variant="quiet"
                    labels={{
                      nameFr: t("categoryNameFr"),
                      nameAr: t("categoryNameAr"),
                      save: t("save"),
                      cancel: t("cancel"),
                    }}
                  />
                </div>
                <form action={moveCategoryAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={category.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button className="flex min-h-11 w-full items-center px-3 text-start">{t("moveUp")}</button>
                </form>
                <form action={moveCategoryAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={category.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button className="flex min-h-11 w-full items-center px-3 text-start">{t("moveDown")}</button>
                </form>
                <form action={toggleCategoryAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={category.id} />
                  <input type="hidden" name="field" value="hide" />
                  <button className="flex min-h-11 w-full items-center px-3 text-start">
                    {category.lifecycle === "published" ? t("hide") : t("show")}
                  </button>
                </form>
                {category.lifecycle === "archived" ? (
                  <form action={toggleCategoryAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={category.id} />
                    <input type="hidden" name="field" value="restore" />
                    <button className="flex min-h-11 w-full items-center px-3 text-start">{t("restore")}</button>
                  </form>
                ) : (
                  <form action={toggleCategoryAction} className="space-y-2 px-3 py-2">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={category.id} />
                    <input type="hidden" name="field" value="archive" />
                    {category._count.items > 0 ? (
                      <select name="reassignTo" required className="w-full rounded border border-border px-2 py-1 text-sm">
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
                    <button className="text-sm">{t("archive")}</button>
                  </form>
                )}
              </RowMenu>
            </li>
          );
        })}
      </ul>
      {categories.length === 0 ? (
        <p className="text-sm text-muted">{t("emptyCategories")}</p>
      ) : null}
    </div>
  );
}
