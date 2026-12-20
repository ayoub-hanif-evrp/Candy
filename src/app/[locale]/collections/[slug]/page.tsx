import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductImage } from "@/components/storefront/ProductImage";
import { Container } from "@/components/ui/Container";
import { Price } from "@/components/ui/Price";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import {
  displayPrice,
  getStorefrontOfferMap,
} from "@/lib/commerce/storefront-offer";
import { Link } from "@/i18n/navigation";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateStaticParams() {
  const catalogue = await getCatalogue();
  return catalogue
    .listCollections()
    .map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const catalogue = await getCatalogue();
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
  const catalogue = await getCatalogue();
  const collection = catalogue.getCollectionBySlug(slug);
  if (!collection) notFound();

  const pack = collection.packId ? catalogue.getPack(collection.packId) : undefined;

  const offers = await getStorefrontOfferMap();
  const t = await getTranslations("detail");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const tPacks = await getTranslations("packs");

  const title = catalogue.localize(collection.title, locale);
  const description = catalogue.localize(collection.shortDescription, locale);
  const packMedia = pack
    ? catalogue.getPrimaryMedia(pack, ["closed", "open"]) ?? pack.media[0]
    : undefined;
  const packPrice = pack ? displayPrice(offers, pack.id) : null;

  const entryProducts = (collection.itemIds ?? [])
    .map((id) => catalogue.getProduct(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const packProducts = pack ? catalogue.getPackComponents(pack) : [];
  const products = entryProducts.length > 0 ? entryProducts : packProducts;

  const otherCollections = catalogue
    .listCollections()
    .filter((item) => item.slug !== slug);

  return (
    <div className="bg-canvas pb-16">
      <Container className="space-y-8 py-5 md:space-y-10 md:py-8">
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("collections"), href: "/#coffrets" },
            { label: title },
          ]}
        />

        <div className="max-w-2xl space-y-3">
          <p className="text-sm text-muted">{t("collectionEyebrow")}</p>
          <h1 className="heading-page text-espresso">{title}</h1>
          <p className="text-base text-muted text-pretty">{description}</p>
        </div>

        {pack ? (
        <section className="grid items-center gap-6 border-y border-border py-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-8 md:py-8">
          <Link
            href={`/coffrets/${pack.slug}`}
            className="relative mx-auto block aspect-square w-full max-w-[20rem] overflow-hidden rounded-[var(--radius-md)] bg-canvas no-underline md:max-w-none"
          >
            {packMedia ? (
              <ProductImage
                media={packMedia}
                alt={catalogue.localize(pack.publicTitle, locale)}
                aspect="auto"
                fillParent
                className="h-full w-full bg-transparent"
                imgClassName="object-contain object-center"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            ) : null}
          </Link>
          <div className="space-y-4">
            <p className="text-sm text-muted">{t("collectionPacks")}</p>
            <h2 className="heading-section text-espresso">
              {catalogue.localize(pack.publicTitle, locale)}
            </h2>
            <p className="text-sm text-muted text-pretty">
              {catalogue.localize(pack.shortDescription, locale)}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {packPrice != null ? (
                <Price
                  minorUnits={packPrice}
                  locale={locale}
                  size="lg"
                  block
                />
              ) : null}
              <Link
                href={`/coffrets/${pack.slug}`}
                className="inline-flex min-h-12 items-center rounded-[var(--radius-sm)] bg-brand px-5 text-sm font-medium text-surface no-underline hover:bg-brand-deep"
              >
                {tPacks("detailsCta")}
              </Link>
            </div>
          </div>
        </section>
        ) : null}

        <section className="space-y-6">
          <h2 className="heading-section text-espresso">
            {t("collectionProducts")}
          </h2>
          <div
            className={
              products.length === 3
                ? "grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-3"
                : "grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4"
            }
          >
            {products.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                locale={locale}
                title={catalogue.localize(item.title, locale)}
                priceMinor={displayPrice(offers, item.id)}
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

        {otherCollections.length > 0 ? (
          <section className="space-y-4">
            <h2 className="text-sm font-medium text-espresso">
              {t("relatedCollections")}
            </h2>
            <div className="flex flex-wrap gap-3">
              {otherCollections.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="inline-flex min-h-11 items-center border border-border px-4 text-sm text-espresso no-underline hover:border-brand hover:text-brand"
                >
                  {catalogue.localize(item.title, locale)}
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </div>
  );
}
