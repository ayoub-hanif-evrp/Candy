import { getLocale, getTranslations } from "next-intl/server";
import { BrandStory } from "@/components/storefront/BrandStory";
import { HeroEditorial } from "@/components/storefront/HeroEditorial";
import { PackShowcase } from "@/components/storefront/PackShowcase";
import { ProductSelection } from "@/components/storefront/ProductSelection";
import { TrustStrip } from "@/components/storefront/TrustStrip";
import { Container } from "@/components/ui/Container";
import { getCatalogue } from "@/lib/catalogue";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import { siteMediaLibrary } from "@/fixtures/site-media";
import type { AppLocale } from "@/i18n/routing";

export async function HomePreview() {
  const t = await getTranslations();
  const locale = (await getLocale()) as AppLocale;
  const catalogue = getCatalogue();
  const commercial = await getCommercialMap();

  const packs = catalogue.listPacks();
  const products = catalogue.listProducts();

  const packItems = packs.map((pack) => ({
    pack,
    title: catalogue.localize(pack.publicTitle, locale),
    summary:
      pack.id === "hammam-pack"
        ? t("coffrets.countHammam")
        : pack.id === "bridal-pack"
          ? t("coffrets.countBridal")
          : t("coffrets.countHair"),
    media:
      catalogue.getPrimaryMedia(pack, ["closed", "open", "editorial"]) ??
      pack.media[0],
    priceMinor: commercial.get(pack.id)?.priceMinor ?? pack.priceMinor ?? null,
  }));

  const hammam = catalogue.getPack("hammam-pack");
  const hammamIds = new Set(hammam?.componentIds ?? []);

  const featuredIds = new Set([
    "aker-fassi-scrub",
    "saharan-tabrima",
    "mchat",
    "hair-serum",
  ]);

  const productItems = products.map((product) => ({
    product,
    title: catalogue.localize(product.title, locale),
    media:
      catalogue.getPrimaryMedia(product, ["primary", "contents"]) ??
      product.media[0],
    hoverMedia: catalogue.getHoverMedia(product),
    priceMinor:
      commercial.get(product.id)?.priceMinor ?? product.priceMinor ?? null,
    categoryLabel:
      product.category === "hair"
        ? t("detail.categoryHair")
        : t("detail.categoryBody"),
    inHammam: hammamIds.has(product.id),
    featured: featuredIds.has(product.id),
  }));

  return (
    <>
      <HeroEditorial
        locale={locale}
        eyebrow={t("hero.eyebrow")}
        headline={t("hero.headline")}
        description={t("hero.description")}
        primaryCta={t("hero.cta")}
        imageAlt={t("hero.imageAlt")}
        media={siteMediaLibrary.hero}
      />

      <PackShowcase
        title={t("packs.title")}
        shopLabel={t("packs.shopLink")}
        items={packItems}
        locale={locale}
      />

      <ProductSelection
        title={t("products.title")}
        shopLabel={t("products.shopLink")}
        locale={locale}
        items={productItems}
        filters={[
          { id: "all", label: t("filters.all") },
          { id: "body", label: t("filters.body") },
          { id: "hair", label: t("filters.hair") },
          { id: "hammam", label: t("nav.hammam") },
        ]}
      />

      <BrandStory
        title={t("story.title")}
        body={t("story.body")}
        note={t("story.note")}
        imageAlt={t("unboxing.imageAlt")}
        media={siteMediaLibrary.unboxing}
      />

      <Container className="pb-4">
        <TrustStrip
          items={[t("trust.cod"), t("trust.casa"), t("trust.delivery")]}
        />
      </Container>
    </>
  );
}
