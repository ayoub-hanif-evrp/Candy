import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { saveHomepageAction } from "@/app/[locale]/admin/catalog-actions";
import { Link } from "@/i18n/navigation";

export default async function AdminBoutiquePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const homepage = await prisma.homepageConfig.findUnique({ where: { id: 1 } });
  const categories = await prisma.category.findMany({
    where: { lifecycle: "published" },
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });
  const featuredCategories = new Set(
    homepage ? (JSON.parse(homepage.featuredCategoryIdsJson) as string[]) : [],
  );
  const featuredProducts = homepage
    ? (JSON.parse(homepage.featuredProductIdsJson) as string[]).join(", ")
    : "";
  const featuredPacks = homepage
    ? (JSON.parse(homepage.featuredPackIdsJson) as string[]).join(", ")
    : "";
  const sectionOrder = homepage
    ? (JSON.parse(homepage.sectionOrderJson) as string[]).join(", ")
    : "hero, packs, products, story";

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("boutique")}</h1>
      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/" className="text-brand no-underline">
          {t("previewDesktop")} FR
        </Link>
        <Link href="/" locale="ar" className="text-brand no-underline">
          {t("previewDesktop")} AR
        </Link>
      </div>
      <form action={saveHomepageAction} className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          {t("heroImage")}
          <input
            name="heroPublicPath"
            defaultValue={homepage?.heroPublicPath ?? ""}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("headingFr")}
          <input
            name="headingFr"
            defaultValue={homepage?.headingFr ?? ""}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("headingAr")}
          <input
            name="headingAr"
            defaultValue={homepage?.headingAr ?? ""}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("ctaTarget")}
          <input
            name="ctaHref"
            defaultValue={homepage?.ctaHref ?? "/boutique"}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <fieldset className="space-y-2">
          <legend className="text-sm">{t("featuredCategories")}</legend>
          {categories.map((category) => (
            <label key={category.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="featuredCategoryId"
                value={category.id}
                defaultChecked={featuredCategories.has(category.id)}
              />
              {category.translations.find((row) => row.locale === locale)?.name}
            </label>
          ))}
        </fieldset>
        <label className="block text-sm">
          {t("featuredProducts")}
          <input
            name="featuredProductIds"
            defaultValue={featuredProducts}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("featuredPacks")}
          <input
            name="featuredPackIds"
            defaultValue={featuredPacks}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t("sectionOrder")}
          <input
            name="sectionOrder"
            defaultValue={sectionOrder}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <button className="min-h-11 rounded bg-brand px-4 text-sm text-surface">{t("save")}</button>
      </form>
      <div className="grid gap-4 lg:grid-cols-2">
        <iframe
          title={`${t("previewDesktop")} FR`}
          src="/fr"
          className="h-[28rem] w-full rounded-[0.75rem] bg-surface hairline"
        />
        <iframe
          title={`${t("previewDesktop")} AR`}
          src="/ar"
          className="h-[28rem] w-full rounded-[0.75rem] bg-surface hairline"
        />
      </div>
    </div>
  );
}
