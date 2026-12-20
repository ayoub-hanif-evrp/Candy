import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { PackContentsList } from "@/components/storefront/PackContentsList";
import { ProductAccordions } from "@/components/storefront/ProductAccordions";
import { ProductDetailLayout } from "@/components/storefront/ProductDetailLayout";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { PurchaseArea } from "@/components/storefront/PurchaseArea";
import { RelatedPacks } from "@/components/storefront/RelatedPacks";
import { Price } from "@/components/ui/Price";
import { WhatsAppHelp } from "@/components/storefront/WhatsAppHelp";
import { resolveCatalogSlug } from "@/lib/catalog/repository";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import {
  displayPrice,
  getStorefrontOffer,
  getStorefrontOfferMap,
} from "@/lib/commerce/storefront-offer";
import { getOrderMode } from "@/lib/commerce/order-mode";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateStaticParams() {
  const catalogue = await getCatalogue();
  return catalogue.listPacks().map((pack) => ({ slug: pack.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = await resolveCatalogSlug("pack", slug);
  const catalogue = await getCatalogue();
  const pack = catalogue.getPackBySlug(resolved ?? slug);
  if (!pack) return {};
  const t = await getTranslations({ locale, namespace: "detail" });
  const title = catalogue.localize(pack.publicTitle, locale as AppLocale);
  const seoTitle = pack.seoTitle
    ? catalogue.localize(pack.seoTitle, locale as AppLocale)
    : "";
  const seoDescription = pack.seoDescription
    ? catalogue.localize(pack.seoDescription, locale as AppLocale)
    : "";
  return {
    title: seoTitle || t("packMetaTitle", { title }),
    description:
      seoDescription ||
      catalogue.localize(pack.shortDescription, locale as AppLocale),
  };
}

export default async function PackDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeRaw, slug } = await params;
  setRequestLocale(localeRaw);
  const locale = (await getLocale()) as AppLocale;
  const resolved = await resolveCatalogSlug("pack", slug);
  if (resolved && resolved !== slug) {
    redirect(`/${localeRaw}/coffrets/${resolved}`);
  }
  const catalogue = await getCatalogue();
  const pack = catalogue.getPackBySlug(resolved ?? slug);
  if (!pack) notFound();

  const t = await getTranslations("coffrets");
  const tDetail = await getTranslations("detail");
  const tBread = await getTranslations("breadcrumbs");
  const tPurchase = await getTranslations("purchase");
  const tPacks = await getTranslations("packs");
  const tLegal = await getTranslations("legal");
  const tCart = await getTranslations("cart");

  const title = catalogue.localize(pack.publicTitle, locale);
  const description = catalogue.localize(pack.shortDescription, locale);
  const components = catalogue.getPackComponents(pack).map((product) => ({
    product,
    title: catalogue.localize(product.title, locale),
    typeLabel:
      product.category === "hair"
        ? tDetail("categoryHair")
        : tDetail("categoryBody"),
    media:
      catalogue.getPrimaryMedia(product, ["primary", "contents"]) ??
      product.media[0],
  }));
  const gifts = catalogue.getPackGifts(pack).map((gift) => ({
    gift,
    title: catalogue.localize(gift.title, locale),
    giftLabel: tPacks("giftIncluded"),
  }));

  const pieceCount = pack.componentIds.reduce(
    (sum, id) => sum + (pack.componentQuantities?.[id] ?? 1),
    0,
  );
  const countLabel =
    (pack.giftIds?.length ?? 0) > 0
      ? t("pieceCountGift", { count: pieceCount })
      : t("pieceCount", { count: pieceCount });

  const related = catalogue.listPacks().filter((p) => p.id !== pack.id);
  const offers = await getStorefrontOfferMap();
  const offer = await getStorefrontOffer(pack.id);
  const orderMode = getOrderMode();
  const priceMinor = offer.priceMinor;

  const accordionItems = [
    {
      id: "contents",
      title: tDetail("accordionPackAbout"),
      body: t("packAboutBody", { count: countLabel }),
    },
    {
      id: "delivery",
      title: tDetail("accordionDelivery"),
      body: `${tLegal("deliveryCod")} ${tLegal("returnsWindow")}`,
    },
  ];

  const waPrefill =
    locale === "ar"
      ? `مرحبا كاندي، لدي سؤال حول ${title}.`
      : `Bonjour candy., j’ai une question sur ${title}.`;

  return (
    <ProductDetailLayout
      locale={locale}
      breadcrumbs={
        <Breadcrumbs
          label={tBread("label")}
          items={[
            { label: tBread("home"), href: "/" },
            { label: tBread("packs"), href: "/coffrets" },
            { label: title },
          ]}
        />
      }
      gallery={<ProductGallery media={pack.media} title={title} locale={locale} />}
      info={
        <div data-testid="product-info">
          <p className="text-[0.78rem] tracking-[0.04em] text-muted">
            {countLabel}
          </p>
          <h1 className="heading-product mt-2 text-espresso text-balance">
            {title}
          </h1>
          {priceMinor != null ? (
            <Price
              minorUnits={priceMinor}
              locale={locale}
              size="lg"
              block
              className="mt-3.5"
            />
          ) : null}
          <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-ink-soft text-pretty md:mt-3.5">
            {description}
          </p>
          <div className="mt-4 md:mt-5">
            <PurchaseArea
              availabilityNote={
                offer.orderable
                  ? tDetail("availableToOrder")
                  : orderMode === "disabled"
                    ? tPurchase("availabilityPreview")
                    : tCart("notOrderableNote")
              }
              primaryLabel={tPurchase("viewShop")}
              primaryHref="/boutique"
              offer={{
                itemId: pack.id,
                kind: "pack",
                orderable: offer.orderable,
                priceMinor: offer.priceMinor,
              }}
            />
          </div>
          <WhatsAppHelp label={tDetail("whatsappHelp")} prefill={waPrefill} />
          <div className="mt-6">
            <PackContentsList
              heading={t("contentsHeading")}
              countLabel={countLabel}
              products={components}
              gifts={gifts}
            />
          </div>
          <div className="mt-6">
            <ProductAccordions items={accordionItems} />
          </div>
        </div>
      }
      after={
        <RelatedPacks
          heading={t("relatedTitle")}
          locale={locale}
          items={related.map((other) => ({
            pack: other,
            title: catalogue.localize(other.publicTitle, locale),
            summary:
              (other.giftIds?.length ?? 0) > 0
                ? t("pieceCountGift", {
                    count: other.componentIds.reduce(
                      (sum, id) => sum + (other.componentQuantities?.[id] ?? 1),
                      0,
                    ),
                  })
                : t("pieceCount", {
                    count: other.componentIds.reduce(
                      (sum, id) => sum + (other.componentQuantities?.[id] ?? 1),
                      0,
                    ),
                  }),
            priceMinor: displayPrice(offers, other.id),
            media:
              catalogue.getPrimaryMedia(other, ["closed", "open"]) ??
              other.media[0],
          }))}
        />
      }
    />
  );
}
