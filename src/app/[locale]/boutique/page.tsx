import type { Metadata } from "next";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { CatalogueToolbar } from "@/components/storefront/CatalogueToolbar";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import {
  displayPrice,
  getStorefrontOfferMap,
} from "@/lib/commerce/storefront-offer";
import {
  filterFromType,
  parseCatalogueQuery,
  parseCatalogueType,
} from "@/lib/catalogue-query";
import { buttonClassName } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function BoutiquePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: localeParam } = await params;
  setRequestLocale(localeParam);
  const locale = (await getLocale()) as AppLocale;
  const sp = await searchParams;
  const type = parseCatalogueType(sp.type);
  const query = parseCatalogueQuery(sp.q);

  const t = await getTranslations("shop");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const tProduct = await getTranslations("product");
  const tFilters = await getTranslations("filters");
  const catalogue = await getCatalogue();
  const offers = await getStorefrontOfferMap();

  let items = catalogue.filterCatalogue(filterFromType(type));
  if (query) {
    const hits = new Set(
      catalogue.searchCatalogue(query, locale).map((item) => item.id),
    );
    items = items.filter((item) => hits.has(item.id));
  }

  return (
    <div className="bg-canvas pb-16">
      <Container className="space-y-4 py-4 md:space-y-6 md:py-8">
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("shop") },
          ]}
        />

        <div className="space-y-1">
          <p className="eyebrow hidden md:block">{t("eyebrow")}</p>
          <h1 className="heading-page text-espresso">{t("title")}</h1>
          <p className="hidden max-w-2xl text-sm text-muted text-pretty md:block">
            {t("subtitle")}
          </p>
        </div>

        <CatalogueToolbar
          type={type}
          query={query}
          resultCount={items.length}
          filters={[
            { id: "all", label: tFilters("all") },
            { id: "packs", label: tFilters("packs") },
            ...catalogue.listCategories().map((category) => ({
              id: category.slug,
              label: category.name[locale],
            })),
          ]}
        />

        {items.length === 0 ? (
          <EmptyState
            title={t("emptyTitle")}
            description={t("emptyDescription")}
            action={
              <Link
                href="/boutique"
                className={buttonClassName("secondary", "no-underline")}
              >
                {t("emptyReset")}
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {items.map((item) => {
              const title =
                item.kind === "pack"
                  ? catalogue.localize(item.publicTitle, locale)
                  : catalogue.localize(item.title, locale);
              const media =
                catalogue.getPrimaryMedia(
                  item,
                  item.kind === "pack"
                    ? ["closed", "open", "editorial"]
                    : ["primary", "contents"],
                ) ?? item.media[0];
              return (
                <ProductCard
                  key={item.id}
                  product={item}
                  locale={locale}
                  title={title}
                  description={catalogue.localize(item.shortDescription, locale)}
                  priceMinor={displayPrice(offers, item.id)}
                  media={media}
                  hoverMedia={catalogue.getHoverMedia(item)}
                  href={catalogue.itemHref(item)}
                  ctaLabel={tProduct("view")}
                />
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}
