import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { PackContentsList } from "@/components/storefront/PackContentsList";
import { ProductAccordions } from "@/components/storefront/ProductAccordions";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { PurchaseArea } from "@/components/storefront/PurchaseArea";
import { Container } from "@/components/ui/Container";
import { Price } from "@/components/ui/Price";
import { getCatalogue } from "@/lib/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import { getOfferability } from "@/lib/commerce/offerability";
import { getOrderMode } from "@/lib/commerce/order-mode";
import { whatsappHref } from "@/config/site";

export function generateStaticParams() {
  return getCatalogue()
    .listPacks()
    .map((pack) => ({ slug: pack.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const catalogue = getCatalogue();
  const pack = catalogue.getPackBySlug(slug);
  if (!pack) return {};
  const t = await getTranslations({ locale, namespace: "detail" });
  const title = catalogue.localize(pack.publicTitle, locale as AppLocale);
  return {
    title: t("packMetaTitle", { title }),
    description: catalogue.localize(pack.shortDescription, locale as AppLocale),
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
  const catalogue = getCatalogue();
  const pack = catalogue.getPackBySlug(slug);
  if (!pack) notFound();

  const t = await getTranslations("coffrets");
  const tDetail = await getTranslations("detail");
  const tBread = await getTranslations("breadcrumbs");
  const tPurchase = await getTranslations("purchase");
  const tPacks = await getTranslations("packs");
  const tLegal = await getTranslations("legal");

  const title = catalogue.localize(pack.publicTitle, locale);
  const description = catalogue.localize(pack.shortDescription, locale);
  const components = catalogue.getPackComponents(pack).map((product) => ({
    product,
    title: catalogue.localize(product.title, locale),
    media:
      catalogue.getPrimaryMedia(product, ["primary", "contents"]) ??
      product.media[0],
  }));
  const gifts = catalogue.getPackGifts(pack).map((gift) => ({
    gift,
    title: catalogue.localize(gift.title, locale),
    giftLabel: tPacks("giftIncluded"),
  }));

  const countLabel =
    pack.id === "bridal-pack"
      ? t("countBridal")
      : pack.id === "hammam-pack"
        ? t("countHammam")
        : t("countHair");

  const related = catalogue.listPacks().filter((p) => p.id !== pack.id);
  const offerability = await getOfferability(pack.id);
  const commercial = await getCommercialMap();
  const orderMode = getOrderMode();
  const tCart = await getTranslations("cart");

  const waPrefill =
    locale === "ar"
      ? `مرحبا كاندي، لدي سؤال حول ${title}.`
      : `Bonjour candy., j’ai une question sur ${title}.`;

  return (
    <div className="bg-canvas pb-16">
      <Container className="space-y-8 py-4 md:space-y-12 md:py-8">
        <Breadcrumbs
          label={tBread("label")}
          items={[
            { label: tBread("home"), href: "/" },
            { label: tBread("packs"), href: "/coffrets" },
            { label: title },
          ]}
        />

        <div
          className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14"
          dir="ltr"
        >
          <ProductGallery media={pack.media} title={title} locale={locale} />

          <div className="space-y-5" dir={locale === "ar" ? "rtl" : "ltr"}>
            <p className="text-sm text-muted">{countLabel}</p>
            <h1 className="heading-page text-espresso text-balance">{title}</h1>
            {(commercial.get(pack.id)?.priceMinor ??
              offerability.priceMinor ??
              pack.priceMinor) != null ? (
              <Price
                minorUnits={
                  (commercial.get(pack.id)?.priceMinor ??
                    offerability.priceMinor ??
                    pack.priceMinor)!
                }
                locale={locale}
                size="lg"
              />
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
              primaryLabel={tPurchase("viewShop")}
              primaryHref="/boutique"
              offer={{
                itemId: pack.id,
                kind: "pack",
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
              {tDetail("whatsappHelp")}
            </a>

            <PackContentsList
              heading={t("contentsHeading")}
              countLabel={countLabel}
              products={components}
              gifts={gifts}
            />

            <ProductAccordions
              items={[
                {
                  id: "about",
                  title: tDetail("accordionAbout"),
                  body: description,
                },
                {
                  id: "delivery",
                  title: tDetail("accordionDelivery"),
                  body: `${tLegal("deliveryCod")} ${tLegal("returnsWindow")}`,
                },
              ]}
            />
          </div>
        </div>

        {related.length > 0 ? (
          <section className="space-y-6">
            <h2 className="heading-section text-espresso">{t("relatedTitle")}</h2>
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              {related.map((other) => (
                <ProductCard
                  key={other.id}
                  product={other}
                  locale={locale}
                  title={catalogue.localize(other.publicTitle, locale)}
                  priceMinor={
                    commercial.get(other.id)?.priceMinor ??
                    other.priceMinor ??
                    null
                  }
                  media={
                    catalogue.getPrimaryMedia(other, ["closed", "open"]) ??
                    other.media[0]
                  }
                  href={`/coffrets/${other.slug}`}
                />
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </div>
  );
}
