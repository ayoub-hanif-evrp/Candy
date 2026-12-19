import type { Metadata } from "next";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import {
  CatalogueToolbar,
  type CatalogueFilterType,
} from "@/components/storefront/CatalogueToolbar";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import {
  filterFromType,
  parseCatalogueQuery,
  parseCatalogueType,
} from "@/lib/catalogue-query";
import { buttonClassName } from "@/components/ui/Button";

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
  const catalogue = getCatalogue();
  const commercial = await getCommercialMap();

  let items = catalogue.filterCatalogue(filterFromType(type));
  if (query) {
    const hits = new Set(
      catalogue.searchCatalogue(query, locale).map((item) => item.id),
    );
    items = items.filter((item) => hits.has(item.id));
  }

  return (
    <div className="bg-canvas pb-16">
      <Container className="space-y-8 py-8 md:space-y-10 md:py-10">
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("shop") },
          ]}
        />

        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("subtitle")}
        />

        <CatalogueToolbar
          type={type as CatalogueFilterType}
          query={query}
          resultCount={items.length}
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
              const overlay = commercial.get(item.id);
              const priceMinor =
                overlay?.priceMinor ?? item.priceMinor ?? null;
              return (
                <ProductCard
                  key={item.id}
                  product={item}
                  locale={locale}
                  title={title}
                  description={catalogue.localize(item.shortDescription, locale)}
                  previewLabel={tProduct("preview")}
                  availabilityLabel={tProduct("unavailable")}
                  priceMinor={priceMinor}
                  media={media}
                  hoverMedia={catalogue.getHoverMedia(item)}
                  href={catalogue.itemHref(item)}
                />
              );
            })}
          </div>
        )}
      </Container>
    </div>
  );
}
