import type { Metadata } from "next";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue, packPieceCount } from "@/lib/catalogue";
import type { PackFixture } from "@/fixtures/catalogue";
import {
  displayPrice,
  getStorefrontOfferMap,
} from "@/lib/commerce/storefront-offer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "coffrets" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

function packCountLabel(
  pack: PackFixture,
  t: Awaited<ReturnType<typeof getTranslations>>,
) {
  const count = packPieceCount(pack);
  return (pack.giftIds?.length ?? 0) > 0
    ? t("pieceCountGift", { count })
    : t("pieceCount", { count });
}

export default async function CoffretsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  setRequestLocale(localeParam);
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("coffrets");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const tProduct = await getTranslations("product");
  const catalogue = await getCatalogue();
  const offers = await getStorefrontOfferMap();
  const packs = catalogue.listPacks();

  return (
    <div className="bg-canvas pb-20">
      <Container className="space-y-8 py-8 md:space-y-10 md:py-10">
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("packs") },
          ]}
        />

        <SectionHeading
          as="h1"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("subtitle")}
        />

        <div className="grid gap-8 lg:grid-cols-3">
          {packs.map((pack) => {
            const title = catalogue.localize(pack.publicTitle, locale);
            const media =
              catalogue.getPrimaryMedia(pack, ["open", "closed", "editorial"]) ??
              pack.media[0];
            return (
              <ProductCard
                key={pack.id}
                product={pack}
                locale={locale}
                title={title}
                priceMinor={displayPrice(offers, pack.id)}
                media={media}
                hoverMedia={catalogue.getHoverMedia(pack)}
                href={`/coffrets/${pack.slug}`}
                meta={packCountLabel(pack, t)}
                ctaLabel={tProduct("view")}
              />
            );
          })}
        </div>
      </Container>
    </div>
  );
}
