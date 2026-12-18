import { getLocale, getTranslations } from "next-intl/server";
import { BrandStory } from "@/components/storefront/BrandStory";
import { CollectionGrid } from "@/components/storefront/CollectionGrid";
import { HeroEditorial } from "@/components/storefront/HeroEditorial";
import { HomeFaq } from "@/components/storefront/HomeFaq";
import { ProductSelection } from "@/components/storefront/ProductSelection";
import { RitualPath } from "@/components/storefront/RitualPath";
import { SignatureBoxShowcase } from "@/components/storefront/SignatureBoxShowcase";
import { TrustStrip } from "@/components/storefront/TrustStrip";
import { UnboxingEditorial } from "@/components/storefront/UnboxingEditorial";
import { Container } from "@/components/ui/Container";
import { getCatalogue } from "@/lib/catalogue";
import {
  categoryBannerByPackId,
  siteMediaLibrary,
} from "@/fixtures/site-media";
import type { AppLocale } from "@/i18n/routing";

export async function HomePreview() {
  const t = await getTranslations();
  const locale = (await getLocale()) as AppLocale;
  const catalogue = getCatalogue();

  const products = catalogue.listProducts();
  const bridal = catalogue.getPack("bridal-pack");
  const hammam = catalogue.getPack("hammam-pack");
  const hair = catalogue.getPack("hair-care-pack");

  if (!bridal || !hammam || !hair) {
    throw new Error("P02 catalogue packs missing");
  }

  const heroMedia = siteMediaLibrary.hero;
  const unboxingMedia = siteMediaLibrary.unboxing;

  const collectionItems = catalogue.listCollections().flatMap((collection) => {
    const pack = catalogue.getPack(collection.packId);
    if (!pack) return [];
    const media =
      categoryBannerByPackId[pack.id] ??
      catalogue.getPrimaryMedia(pack, ["closed", "open", "editorial"]) ??
      pack.media[0];
    return [
      {
        collection,
        pack,
        media,
        title: catalogue.localize(collection.title, locale),
        description: catalogue.localize(collection.shortDescription, locale),
      },
    ];
  });

  function toPackCard(pack: NonNullable<typeof bridal>) {
    const media =
      catalogue.getPrimaryMedia(pack, ["open", "closed"]) ?? pack.media[0];
    const components = catalogue.getPackComponents(pack).map((product) => ({
      product,
      label: catalogue.localize(product.title, locale),
    }));
    const gifts = catalogue
      .getPackGifts(pack)
      .map(
        (gift) =>
          `${catalogue.localize(gift.title, locale)} (${t("packs.giftIncluded")})`,
      );

    return {
      pack,
      title: catalogue.localize(pack.publicTitle, locale),
      description: catalogue.localize(pack.shortDescription, locale),
      media,
      components,
      gifts,
      contentsLabel: t("packs.contents"),
      previewLabel: t("packs.previewBadge"),
    };
  }

  function mapProducts(list: typeof products) {
    return list.map((product) => ({
      product,
      title: catalogue.localize(product.title, locale),
      description: catalogue.localize(product.shortDescription, locale),
      media:
        catalogue.getPrimaryMedia(product, ["primary", "contents"]) ??
        product.media[0],
    }));
  }

  const bodyProducts = products.filter((p) => p.category === "body");
  const hairProducts = products.filter((p) => p.category === "hair");

  return (
    <>
      <HeroEditorial
        eyebrow={t("hero.eyebrow")}
        headline={t("hero.headline")}
        arabicLine={t("hero.arabicLine")}
        description={t("hero.description")}
        primaryCta={t("hero.cta")}
        secondaryCta={t("hero.secondary")}
        imageAlt={t("hero.imageAlt")}
        media={heroMedia}
      />

      <Container className="py-2 md:py-4">
        <TrustStrip
          items={[t("trust.cod"), t("trust.family"), t("trust.guest")]}
        />
      </Container>

      <CollectionGrid
        eyebrow={t("collections.eyebrow")}
        title={t("collections.title")}
        subtitle={t("collections.subtitle")}
        exploreLabel={t("collections.explore")}
        items={collectionItems}
      />

      <RitualPath
        eyebrow={t("path.eyebrow")}
        title={t("path.title")}
        subtitle={t("path.subtitle")}
        steps={[
          {
            index: "01",
            title: t("path.step1Title"),
            description: t("path.step1Body"),
          },
          {
            index: "02",
            title: t("path.step2Title"),
            description: t("path.step2Body"),
          },
          {
            index: "03",
            title: t("path.step3Title"),
            description: t("path.step3Body"),
          },
        ]}
      />

      <SignatureBoxShowcase
        locale={locale}
        eyebrow={t("packs.eyebrow")}
        title={t("packs.title")}
        subtitle={t("packs.subtitle")}
        featured={toPackCard(bridal)}
        others={[toPackCard(hammam), toPackCard(hair)]}
        detailsCta={t("packs.detailsCta")}
      />

      <UnboxingEditorial
        eyebrow={t("unboxing.eyebrow")}
        title={t("unboxing.title")}
        description={t("unboxing.description")}
        cta={t("unboxing.cta")}
        ctaHref="/boutique"
        caption={t("unboxing.caption")}
        poster={unboxingMedia}
        alt={t("unboxing.imageAlt")}
        packHref={`/coffrets/${bridal.slug}`}
        packDetailLabel={t("unboxing.packDetail")}
        contentsHeading={t("unboxing.contentsHeading")}
        giftSuffix={t("unboxing.giftSuffix")}
        contents={[
          ...catalogue.getPackComponents(bridal).map((product) => ({
            id: product.id,
            label: catalogue.localize(product.title, locale),
            href: `/produits/${product.slug}`,
          })),
          ...catalogue.getPackGifts(bridal).map((gift) => ({
            id: gift.id,
            label: catalogue.localize(gift.title, locale),
            gift: true as const,
          })),
        ]}
      />

      <ProductSelection
        title={t("products.title")}
        subtitle={t("products.subtitle")}
        previewLabel={t("product.preview")}
        groups={[
          {
            id: "body",
            title: t("products.bodyTitle"),
            description: t("products.bodySubtitle"),
            items: mapProducts(bodyProducts),
          },
          {
            id: "hair",
            title: t("products.hairTitle"),
            description: t("products.hairSubtitle"),
            items: mapProducts(hairProducts),
          },
        ]}
      />

      <BrandStory
        eyebrow={t("story.eyebrow")}
        title={t("story.title")}
        body={t("story.body")}
        note={t("story.note")}
      />

      <HomeFaq
        title={t("faq.title")}
        subtitle={t("faq.subtitle")}
        items={[
          { question: t("faq.q1"), answer: t("faq.a1") },
          { question: t("faq.q2"), answer: t("faq.a2") },
          { question: t("faq.q3"), answer: t("faq.a3") },
        ]}
      />
    </>
  );
}
