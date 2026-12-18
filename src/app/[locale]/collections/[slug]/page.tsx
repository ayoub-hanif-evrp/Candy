import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductImage } from "@/components/storefront/ProductImage";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { AppLocale } from "@/i18n/routing";
import { categoryBannerByPackId } from "@/fixtures/site-media";
import { getCatalogue } from "@/lib/catalogue";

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

  const t = await getTranslations("detail");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const tProduct = await getTranslations("product");

  const title = catalogue.localize(collection.title, locale);
  const description = catalogue.localize(collection.shortDescription, locale);
  const heroMedia =
    categoryBannerByPackId[pack.id] ??
    catalogue.getPrimaryMedia(pack, ["editorial", "open", "closed"]) ??
    pack.media[0];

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
      <div className="relative min-h-[16rem] overflow-hidden border-b border-border md:min-h-[22rem]">
        <ProductImage
          media={heroMedia}
          alt={title}
          aspect="auto"
          priority
          className="absolute inset-0 h-full w-full rounded-none"
          imgClassName="object-cover"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-espresso/25 to-transparent"
          aria-hidden
        />
        <Container className="relative flex min-h-[16rem] flex-col justify-end py-10 md:min-h-[22rem] md:py-14">
          <p className="text-xs uppercase tracking-[0.16em] text-surface/80">
            {t("collectionEyebrow")}
          </p>
          <h1 className="mt-2 font-display text-4xl text-surface md:text-5xl text-balance">
            {title}
          </h1>
          <p className="mt-3 max-w-xl text-base text-surface/90 text-pretty">
            {description}
          </p>
        </Container>
      </div>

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
