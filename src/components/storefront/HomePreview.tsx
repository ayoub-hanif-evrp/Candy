import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { BrandStory } from "@/components/storefront/BrandStory";
import { HeroEditorial } from "@/components/storefront/HeroEditorial";
import { PackShowcase } from "@/components/storefront/PackShowcase";
import { ProductSelection } from "@/components/storefront/ProductSelection";
import { TrustStrip } from "@/components/storefront/TrustStrip";
import { Container } from "@/components/ui/Container";
import { Link } from "@/i18n/navigation";
import { getCatalogue } from "@/lib/catalogue";
import {
  displayPrice,
  getStorefrontOfferMap,
} from "@/lib/commerce/storefront-offer";
import { siteMediaLibrary } from "@/fixtures/site-media";
import type { AppLocale } from "@/i18n/routing";

function packSummary(
  pack: { componentIds: string[]; componentQuantities?: Record<string, number>; giftIds?: string[] },
  t: (key: string, values?: { count: number }) => string,
) {
  const count = pack.componentIds.reduce(
    (sum, id) => sum + (pack.componentQuantities?.[id] ?? 1),
    0,
  );
  return (pack.giftIds?.length ?? 0) > 0
    ? t("coffrets.pieceCountGift", { count })
    : t("coffrets.pieceCount", { count });
}

export async function HomePreview() {
  const t = await getTranslations();
  const locale = (await getLocale()) as AppLocale;
  const catalogue = await getCatalogue();
  const offers = await getStorefrontOfferMap();
  const homepage = catalogue.homepage();

  const featuredPackIds = homepage.featuredPackIds.length
    ? homepage.featuredPackIds
    : catalogue.listPacks().map((pack) => pack.id);
  const packs = featuredPackIds
    .map((id) => catalogue.getPack(id))
    .filter((pack): pack is NonNullable<typeof pack> => Boolean(pack));
  const products = catalogue.listProducts();

  const packItems = packs.map((pack) => ({
    pack,
    title: catalogue.localize(pack.publicTitle, locale),
    summary: packSummary(pack, t),
    media:
      catalogue.getPrimaryMedia(pack, ["closed", "open", "editorial"]) ??
      pack.media[0],
    priceMinor: displayPrice(offers, pack.id),
  }));

  const featuredIds = new Set(
    homepage.featuredProductIds.length
      ? homepage.featuredProductIds
      : products.slice(0, 4).map((product) => product.id),
  );

  const productItems = products.map((product) => ({
    product,
    title: catalogue.localize(product.title, locale),
    media:
      catalogue.getPrimaryMedia(product, ["primary", "contents"]) ??
      product.media[0],
    hoverMedia: catalogue.getHoverMedia(product),
    priceMinor: displayPrice(offers, product.id),
    categoryLabel:
      catalogue.listCategories().find((category) => category.slug === product.category)
        ?.name[locale] ?? product.category,
    inHammam: false,
    featured: featuredIds.has(product.id),
  }));

  const heroMedia = homepage.heroPublicPath
    ? {
        ...siteMediaLibrary.hero,
        src: homepage.heroPublicPath,
        thumbSrc: homepage.heroPublicPath,
      }
    : siteMediaLibrary.hero;

  const hero = (
    <>
      <HeroEditorial
        locale={locale}
        eyebrow={t("hero.eyebrow")}
        headline={homepage.heading[locale] || t("hero.headline")}
        description={t("hero.description")}
        primaryCta={t("hero.cta")}
        ctaHref={homepage.ctaHref || "#coffrets"}
        imageAlt={t("hero.imageAlt")}
        media={heroMedia}
      />
      {homepage.featuredCategoryIds.length ? (
        <Container className="flex flex-wrap gap-3 py-4">
          {catalogue
            .listCategories()
            .filter((category) => homepage.featuredCategoryIds.includes(category.id))
            .map((category) => (
              <Link
                key={category.id}
                href={`/boutique?type=${category.slug}`}
                className="rounded-[0.5rem] bg-surface px-3 py-2 text-sm no-underline hairline"
              >
                {category.name[locale]}
              </Link>
            ))}
        </Container>
      ) : null}
    </>
  );

  const sections: Record<string, ReactNode> = {
    hero,
    packs: (
      <PackShowcase
        title={t("packs.title")}
        shopLabel={t("packs.shopLink")}
        items={packItems}
        locale={locale}
      />
    ),
    products: (
      <ProductSelection
        title={t("products.title")}
        shopLabel={t("products.shopLink")}
        locale={locale}
        items={productItems}
        filters={[
          { id: "all", label: t("filters.all") },
          ...catalogue
            .listCategories()
            .filter((category) => category.navVisible)
            .map((category) => ({
              id: category.slug,
              label: category.name[locale],
            })),
        ]}
      />
    ),
    story: (
      <BrandStory
        title={t("story.title")}
        body={t("story.body")}
        note={t("story.note")}
        imageAlt={t("unboxing.imageAlt")}
        media={siteMediaLibrary.unboxing}
      />
    ),
  };

  const order = homepage.sectionOrder.length
    ? homepage.sectionOrder
    : ["hero", "packs", "products", "story"];

  return (
    <>
      {order.map((key) => (
        <div key={key}>{sections[key] ?? null}</div>
      ))}
      <Container className="pb-4">
        <TrustStrip
          items={[t("trust.cod"), t("trust.casa"), t("trust.delivery")]}
        />
      </Container>
    </>
  );
}
