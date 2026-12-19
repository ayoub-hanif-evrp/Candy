import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import { categoryBannerByPackId } from "@/fixtures/site-media";
import { cn } from "@/lib/cn";
import Image from "next/image";

export function generateStaticParams() {
  return getCatalogue()
    .listCollections()
    .map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const catalogue = getCatalogue();
  const collection = catalogue.getCollectionBySlug(slug);
  if (!collection) return {};
  const t = await getTranslations({ locale, namespace: "detail" });
  const title = catalogue.localize(collection.title, locale as AppLocale);
  return {
    title: t("collectionMetaTitle", { title }),
    description: catalogue.localize(
      collection.shortDescription,
      locale as AppLocale,
    ),
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  setRequestLocale(localeParam);
  const locale = (await getLocale()) as AppLocale;
  const catalogue = getCatalogue();
  const collection = catalogue.getCollectionBySlug(slug);
  if (!collection) notFound();

  const pack = catalogue.getPack(collection.packId);
  if (!pack) notFound();

  const commercial = await getCommercialMap();
  const t = await getTranslations("detail");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const tProduct = await getTranslations("product");

  const title = catalogue.localize(collection.title, locale);
  const description = catalogue.localize(collection.shortDescription, locale);
  const heroMedia =
    categoryBannerByPackId[pack.id] ??
    catalogue.getPrimaryMedia(pack, ["closed", "editorial"]) ??
    pack.media.find((m) => m.role === "closed") ??
    pack.media[0];

  const heroIsPortrait = Boolean(
    heroMedia && heroMedia.height > heroMedia.width,
  );

  const packProducts = catalogue.getPackComponents(pack);
  const relatedProducts =
    slug === "cheveux"
      ? catalogue.listProducts().filter((p) => p.category === "hair")
      : slug === "hammam"
        ? catalogue.listProducts().filter((p) => p.category === "body")
        : packProducts;

  // Prefer pack membership order, then fill with category peers without duplicates.
  const seen = new Set(packProducts.map((p) => p.id));
  const products = [
    ...packProducts,
    ...relatedProducts.filter((p) => !seen.has(p.id)),
  ];

  return (
    <div className="bg-canvas pb-20">
      <section className="border-b border-border bg-espresso">
        <div
          className="grid md:grid-cols-2"
          dir="ltr"
        >
          <div
            dir={locale === "ar" ? "rtl" : "ltr"}
            className="order-2 flex flex-col justify-center gap-3 px-6 py-7 text-surface sm:px-8 md:order-1 md:gap-4 md:px-10 md:py-8 lg:px-14"
          >
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-antique-gold">
              {t("collectionEyebrow")}
            </p>
            <span
              className="block h-px w-12 bg-antique-gold/85"
              aria-hidden
            />
            <h1 className="font-display text-[clamp(2.15rem,3.6vw,3.35rem)] leading-[1.04] text-balance text-surface">
              {title}
            </h1>
            <p className="max-w-sm text-sm leading-relaxed text-surface/88 text-pretty md:text-[0.98rem]">
              {description}
            </p>
          </div>

          <div
            className={cn(
              "relative order-1 bg-espresso md:order-2",
              heroIsPortrait
                ? "aspect-[4/5] max-h-[28rem] md:max-h-none"
                : "aspect-[16/9]",
            )}
          >
            {heroMedia ? (
              <Image
                src={heroMedia.src}
                alt={title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className={cn(
                  heroIsPortrait
                    ? "object-contain object-center"
                    : "object-cover object-[72%_center]",
                )}
              />
            ) : null}
          </div>
        </div>
      </section>

      <Container className="space-y-12 py-10 md:py-14">
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("collections"), href: "/#collections" },
            { label: title },
          ]}
        />

        <section className="space-y-6">
          <SectionHeading title={t("collectionPacks")} />
          <div className="max-w-md">
            <ProductCard
              product={pack}
              locale={locale}
              title={catalogue.localize(pack.publicTitle, locale)}
              description={catalogue.localize(pack.shortDescription, locale)}
              previewLabel={tProduct("preview")}
              availabilityLabel={tProduct("unavailable")}
              priceMinor={
                commercial.get(pack.id)?.priceMinor ?? pack.priceMinor ?? null
              }
              media={
                catalogue.getPrimaryMedia(pack, ["open", "closed"]) ??
                pack.media[0]
              }
              hoverMedia={catalogue.getHoverMedia(pack)}
              href={`/coffrets/${pack.slug}`}
            />
          </div>
        </section>

        <section className="space-y-6">
          <SectionHeading title={t("collectionProducts")} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                locale={locale}
                title={catalogue.localize(item.title, locale)}
                description={catalogue.localize(item.shortDescription, locale)}
                previewLabel={tProduct("preview")}
                availabilityLabel={tProduct("unavailable")}
                priceMinor={
                  commercial.get(item.id)?.priceMinor ?? item.priceMinor ?? null
                }
                media={
                  catalogue.getPrimaryMedia(item, ["primary", "contents"]) ??
                  item.media[0]
                }
                hoverMedia={catalogue.getHoverMedia(item)}
                href={`/produits/${item.slug}`}
              />
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
