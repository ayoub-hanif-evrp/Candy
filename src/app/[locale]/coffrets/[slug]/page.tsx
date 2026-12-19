import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { PackContentsList } from "@/components/storefront/PackContentsList";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { PurchaseArea } from "@/components/storefront/PurchaseArea";
import { Container } from "@/components/ui/Container";
import { getCatalogue } from "@/lib/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import { getOfferability } from "@/lib/commerce/offerability";
import { getOrderMode } from "@/lib/commerce/order-mode";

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
  const tBread = await getTranslations("breadcrumbs");
  const tPurchase = await getTranslations("purchase");
  const tProduct = await getTranslations("product");
  const tPacks = await getTranslations("packs");

  const title = catalogue.localize(pack.publicTitle, locale);
  const description = catalogue.localize(pack.shortDescription, locale);
  const components = catalogue.getPackComponents(pack).map((product) => ({
    product,
    title: catalogue.localize(product.title, locale),
    description: catalogue.localize(product.shortDescription, locale),
    media:
      catalogue.getPrimaryMedia(product, ["primary", "contents"]) ??
      product.media[0],
  }));
  const gifts = catalogue.getPackGifts(pack).map((gift) => ({
    gift,
    title: catalogue.localize(gift.title, locale),
    description: catalogue.localize(gift.shortDescription, locale),
    giftLabel: tPacks("giftIncluded"),
  }));

  const countLabel =
    pack.id === "bridal-pack"
      ? t("countBridal")
      : pack.id === "hammam-pack"
        ? t("countHammam")
        : t("countHair");

  const related = catalogue
    .listPacks()
    .filter((p) => p.id !== pack.id)
    .slice(0, 2);
  const offerability = await getOfferability(pack.id);
  const commercial = await getCommercialMap();
  const orderMode = getOrderMode();
  const tCart = await getTranslations("cart");

  return (
    <div className="bg-canvas pb-20">
      <Container className="space-y-10 py-10 md:py-14">
        <Breadcrumbs
          label={tBread("label")}
          items={[
            { label: tBread("home"), href: "/" },
            { label: tBread("packs"), href: "/coffrets" },
            { label: title },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-12">
          <div className="flex flex-col gap-6 lg:order-1">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">
              {tProduct("preview")}
            </p>
            <h1 className="font-display text-4xl text-espresso md:text-5xl text-balance">
              {title}
            </h1>
            <p className="text-base text-muted text-pretty md:text-lg">
              {description}
            </p>
            <p className="text-xs uppercase tracking-[0.14em] text-espresso/70">
              {countLabel}
            </p>
            <PurchaseArea
              availabilityNote={
                offerability.orderable
                  ? tCart("orderableNote")
                  : orderMode === "disabled"
                    ? `${tPurchase("availabilityPreview")} ${tPurchase("codNote")}`
                    : tCart("notOrderableNote")
              }
              primaryLabel={tPurchase("viewShop")}
              primaryHref="/boutique"
              secondaryLabel={
                pack.id === "bridal-pack" ? t("unboxingCta") : undefined
              }
              secondaryHref={
                pack.id === "bridal-pack" ? "/#unboxing" : undefined
              }
              offer={{
                itemId: pack.id,
                kind: "pack",
                orderable: offerability.orderable,
                priceMinor: offerability.priceMinor,
              }}
              locale={locale}
              codLabel={tPurchase("codNote")}
            />
          </div>
          <ProductGallery
            media={pack.media}
            title={title}
            locale={locale}
            className="lg:order-2"
          />
        </div>

        <PackContentsList
          heading={t("contentsHeading")}
          countLabel={countLabel}
          products={components}
          gifts={gifts}
        />

        {related.length > 0 ? (
          <section className="space-y-6">
            <h2 className="font-display text-2xl text-espresso md:text-3xl">
              {t("relatedTitle")}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {related.map((other) => (
                <ProductCard
                  key={other.id}
                  product={other}
                  locale={locale}
                  title={catalogue.localize(other.publicTitle, locale)}
                  description={catalogue.localize(
                    other.shortDescription,
                    locale,
                  )}
                  previewLabel={tProduct("preview")}
                  availabilityLabel={tProduct("unavailable")}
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

        <p className="text-sm text-muted">
          <Link href="/coffrets" className="text-brand no-underline hover:underline">
            ← {tBread("packs")}
          </Link>
          {pack.id === "bridal-pack" ? (
            <>
              {" · "}
              <Link
                href="/#unboxing"
                className="text-brand no-underline hover:underline"
              >
                {t("unboxingCta")}
              </Link>
            </>
          ) : null}
        </p>
      </Container>
    </div>
  );
}
