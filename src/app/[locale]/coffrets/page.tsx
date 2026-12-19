import type { Metadata } from "next";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";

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
  packId: string,
  t: Awaited<ReturnType<typeof getTranslations>>,
) {
  if (packId === "hammam-pack") return t("countHammam");
  if (packId === "bridal-pack") return t("countBridal");
  return t("countHair");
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
  const catalogue = getCatalogue();
  const commercial = await getCommercialMap();
  const packs = catalogue.listPacks();

  return (
    <div className="bg-canvas pb-20">
      <Container className="space-y-10 py-10 md:space-y-14 md:py-14">
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("packs") },
          ]}
        />

        <SectionHeading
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
            const overlay = commercial.get(pack.id);
            return (
              <ProductCard
                key={pack.id}
                product={pack}
                locale={locale}
                title={title}
                description={`${catalogue.localize(pack.shortDescription, locale)} · ${packCountLabel(pack.id, t)}`}
                previewLabel={tProduct("preview")}
                availabilityLabel={tProduct("unavailable")}
                priceMinor={overlay?.priceMinor ?? pack.priceMinor ?? null}
                media={media}
                hoverMedia={catalogue.getHoverMedia(pack)}
                href={`/coffrets/${pack.slug}`}
                className="bg-surface"
              />
            );
          })}
        </div>
      </Container>
    </div>
  );
}
