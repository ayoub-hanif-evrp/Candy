import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductAccordions } from "@/components/storefront/ProductAccordions";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { ProductImage } from "@/components/storefront/ProductImage";
import { PurchaseArea } from "@/components/storefront/PurchaseArea";
import { Container } from "@/components/ui/Container";
import { Price } from "@/components/ui/Price";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import { getOfferability } from "@/lib/commerce/offerability";
import { getOrderMode } from "@/lib/commerce/order-mode";
import { whatsappHref } from "@/config/site";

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
  const tRitual = await getTranslations("ritual");
  const tLegal = await getTranslations("legal");

  const title = catalogue.localize(product.title, locale);
  const description = catalogue.localize(product.shortDescription, locale);
  const categoryLabel =
    product.category === "body" ? t("categoryBody") : t("categoryHair");
  const containingPacks = catalogue.packsContaining(product.id);
  const related = catalogue
    .listProducts()
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  const offerability = await getOfferability(product.id);
  const commercial = await getCommercialMap();
  const orderMode = getOrderMode();
  const tCart = await getTranslations("cart");
  const priceMinor =
    commercial.get(product.id)?.priceMinor ??
    offerability.priceMinor ??
    product.priceMinor ??
    null;

  const waPrefill =
    locale === "ar"
      ? `مرحبا كاندي، لدي سؤال حول ${title}.`
      : `Bonjour candy., j’ai une question sur ${title}.`;

  return (
    <div className="bg-canvas pb-16">
      <Container className="space-y-8 py-4 md:space-y-12 md:py-8">
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("shop"), href: "/boutique" },
            { label: title },
          ]}
        />

        <div
          className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14"
          dir="ltr"
        >
          <ProductGallery media={product.media} title={title} locale={locale} />

          <div
            className="space-y-5"
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            <p className="text-sm text-muted">{categoryLabel}</p>
            <h1 className="heading-page text-espresso text-balance">{title}</h1>
            {priceMinor != null ? (
              <Price minorUnits={priceMinor} locale={locale} size="lg" />
            ) : null}
            <p className="max-w-md text-base text-ink-soft text-pretty">
              {description}
            </p>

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
            />

            <a
              href={whatsappHref(waPrefill)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-muted no-underline hover:text-brand"
            >
              <MessageCircle className="size-4" strokeWidth={1.6} aria-hidden />
              {t("whatsappHelp")}
            </a>

            <ProductAccordions
              items={[
                {
                  id: "about",
                  title: t("accordionAbout"),
                  body: description,
                },
                {
                  id: "use",
                  title: t("accordionUse"),
                  body: `${tRitual("useBody")} ${tRitual("honesty")}`,
                },
                {
                  id: "delivery",
                  title: t("accordionDelivery"),
                  body: `${tLegal("deliveryCod")} ${tLegal("returnsWindow")}`,
                },
              ]}
            />
          </div>
        </div>

        {containingPacks.length > 0 ? (
          <section className="space-y-4">
            <h2 className="heading-section text-espresso">{t("inPacksTitle")}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {containingPacks.map((pack) => {
                const media =
                  catalogue.getPrimaryMedia(pack, ["closed", "open"]) ??
                  pack.media[0];
                const title = catalogue.localize(pack.publicTitle, locale);
                return (
                  <li key={pack.id}>
                    <Link
                      href={`/coffrets/${pack.slug}`}
                      className="flex min-h-16 items-center gap-3 no-underline"
                    >
                      {media ? (
                        <ProductImage
                          media={media}
                          alt={title}
                          preferThumb
                          aspect="square"
                          className="size-16 shrink-0 bg-canvas"
                          sizes="64px"
                        />
                      ) : null}
                      <span className="text-sm text-espresso">{title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="space-y-6">
            <h2 className="heading-section text-espresso">{t("relatedTitle")}</h2>
            <div
              className={
                related.length >= 4
                  ? "grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4"
                  : related.length === 3
                    ? "grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-3"
                    : "grid grid-cols-2 gap-4 md:gap-6"
              }
            >
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  locale={locale}
                  title={catalogue.localize(item.title, locale)}
                  previewLabel={tProduct("preview")}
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
