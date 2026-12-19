import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { PurchaseArea } from "@/components/storefront/PurchaseArea";
import { Container } from "@/components/ui/Container";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import { getOfferability } from "@/lib/commerce/offerability";
import { getOrderMode } from "@/lib/commerce/order-mode";

export function generateStaticParams() {
  return getCatalogue()
    .listProducts()
    .map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const catalogue = getCatalogue();
  const product = catalogue.getProductBySlug(slug);
  if (!product) return {};
  const t = await getTranslations({ locale, namespace: "detail" });
  const title = catalogue.localize(product.title, locale as AppLocale);
  return {
    title: t("productMetaTitle", { title }),
    description: catalogue.localize(
      product.shortDescription,
      locale as AppLocale,
    ),
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  setRequestLocale(localeParam);
  const locale = (await getLocale()) as AppLocale;
  const catalogue = getCatalogue();
  const product = catalogue.getProductBySlug(slug);
  if (!product) notFound();

  const t = await getTranslations("detail");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const tPurchase = await getTranslations("purchase");
  const tProduct = await getTranslations("product");

  const title = catalogue.localize(product.title, locale);
  const description = catalogue.localize(product.shortDescription, locale);
  const categoryLabel =
    product.category === "body" ? t("categoryBody") : t("categoryHair");
  const containingPacks = catalogue.packsContaining(product.id);
  const related = catalogue
    .listProducts()
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);
  const offerability = await getOfferability(product.id);
  const commercial = await getCommercialMap();
  const orderMode = getOrderMode();
  const tCart = await getTranslations("cart");
  const tRitual = await getTranslations("ritual");

  return (
    <div className="bg-canvas pb-20">
      <Container className="space-y-10 py-10 md:space-y-14 md:py-14">
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("shop"), href: "/boutique" },
            { label: title },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6 lg:order-1">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">
                {categoryLabel}
              </p>
              <h1 className="font-display text-4xl text-espresso md:text-5xl text-balance">
                {title}
              </h1>
              <p className="text-base text-muted text-pretty md:text-lg">
                {description}
              </p>
            </div>

            {containingPacks.length > 0 ? (
              <div className="space-y-3">
                <h2 className="font-display text-xl text-espresso">
                  {t("inPacksTitle")}
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {containingPacks.map((pack) => (
                    <li key={pack.id}>
                      <Link
                        href={`/coffrets/${pack.slug}`}
                        className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] bg-surface px-4 text-sm text-espresso no-underline hairline hover:bg-blush/40"
                      >
                        {catalogue.localize(pack.publicTitle, locale)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <PurchaseArea
              availabilityNote={
                offerability.orderable
                  ? tCart("orderableNote")
                  : orderMode === "disabled"
                    ? tPurchase("availabilityPreview")
                    : tCart("notOrderableNote")
              }
              primaryLabel={tPurchase("discoverPacks")}
              primaryHref="/coffrets"
              secondaryLabel={tPurchase("viewShop")}
              secondaryHref="/boutique"
              offer={{
                itemId: product.id,
                kind: "product",
                orderable: offerability.orderable,
                priceMinor: offerability.priceMinor,
              }}
              locale={locale}
              codLabel={tPurchase("codNote")}
            />

            <div className="space-y-3 border-t border-border/70 pt-6">
              <p className="eyebrow">{tRitual("title")}</p>
              <h2 className="font-display text-2xl text-espresso">
                {tRitual("use")}
              </h2>
              <p className="text-sm text-ink-soft text-pretty md:text-base">
                {tRitual("useBody")}
              </p>
              <p className="text-xs text-muted text-pretty">{tRitual("honesty")}</p>
            </div>
          </div>

          <ProductGallery
            media={product.media}
            title={title}
            locale={locale}
            className="lg:order-2"
          />
        </div>

        {related.length > 0 ? (
          <section className="space-y-6">
            <h2 className="font-display text-2xl text-espresso md:text-3xl">
              {t("relatedTitle")}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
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
        ) : null}
      </Container>
    </div>
  );
}
