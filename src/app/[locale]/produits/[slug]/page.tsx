import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductAccordions } from "@/components/storefront/ProductAccordions";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductDetailLayout } from "@/components/storefront/ProductDetailLayout";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { ProductStory } from "@/components/storefront/ProductStory";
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
  return catalogue.listProducts().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = await resolveCatalogSlug("product", slug);
  const catalogue = await getCatalogue();
  const product = catalogue.getProductBySlug(resolved ?? slug);
  if (!product) return {};
  const t = await getTranslations({ locale, namespace: "detail" });
  const title = catalogue.localize(product.title, locale as AppLocale);
  const seoTitle = product.seoTitle
    ? catalogue.localize(product.seoTitle, locale as AppLocale)
    : "";
  const seoDescription = product.seoDescription
    ? catalogue.localize(product.seoDescription, locale as AppLocale)
    : "";
  return {
    title: seoTitle || t("productMetaTitle", { title }),
    description:
      seoDescription ||
      catalogue.localize(product.shortDescription, locale as AppLocale),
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
  const resolved = await resolveCatalogSlug("product", slug);
  if (resolved && resolved !== slug) {
    redirect(`/${localeParam}/produits/${resolved}`);
  }
  const catalogue = await getCatalogue();
  const product = catalogue.getProductBySlug(resolved ?? slug);
  if (!product) notFound();

  const t = await getTranslations("detail");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const tPurchase = await getTranslations("purchase");
  const tLegal = await getTranslations("legal");
  const tCoffrets = await getTranslations("coffrets");

  const title = catalogue.localize(product.title, locale);
  const description = catalogue.localize(product.shortDescription, locale);
  const categoryLabel =
    catalogue.listCategories().find((category) => category.slug === product.category)
      ?.name[locale] ?? product.category;
  const detail = catalogue.detailFor(product.id);
  const copy = {
    about: detail?.about,
    texture: detail?.texture,
    usage: detail?.usage,
    story: detail?.story
      ? { ...detail.story, mediaRole: "contents" as const }
      : undefined,
    complements: catalogue.complementsFor(product.id),
  };
  const containingPacks = catalogue.packsContaining(product.id);
  const offers = await getStorefrontOfferMap();
  const offer = await getStorefrontOffer(product.id);
  const orderMode = getOrderMode();
  const tCart = await getTranslations("cart");
  const priceMinor = offer.priceMinor;

  const complements = copy.complements
    .map((id) => catalogue.getProduct(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 3);

  const storyMedia = copy.story
    ? product.media.find((item) => item.role === copy.story?.mediaRole)
    : undefined;

  const accordionItems = [
    copy.about
      ? {
          id: "about",
          title: t("accordionAbout"),
          body: catalogue.localize(copy.about, locale),
        }
      : null,
    copy.texture
      ? {
          id: "texture",
          title: t("accordionTexture"),
          body: catalogue.localize(copy.texture, locale),
        }
      : null,
    copy.usage
      ? {
          id: "use",
          title: t("accordionUse"),
          body: catalogue.localize(copy.usage, locale),
        }
      : null,
    {
      id: "delivery",
      title: t("accordionDelivery"),
      body: `${tLegal("deliveryCod")} ${tLegal("returnsWindow")}`,
    },
  ].filter((item): item is { id: string; title: string; body: string } =>
    Boolean(item),
  );

  const waPrefill =
    locale === "ar"
      ? `مرحبا كاندي، لدي سؤال حول ${title}.`
      : `Bonjour candy., j’ai une question sur ${title}.`;

  return (
    <ProductDetailLayout
      locale={locale}
      breadcrumbs={
        <Breadcrumbs
          label={tBreadcrumbs("label")}
          items={[
            { label: tBreadcrumbs("home"), href: "/" },
            { label: tBreadcrumbs("shop"), href: "/boutique" },
            { label: title },
          ]}
        />
      }
      gallery={
        <ProductGallery media={product.media} title={title} locale={locale} />
      }
      info={
        <div data-testid="product-info">
          <p className="text-[0.78rem] tracking-[0.04em] text-muted">
            {categoryLabel}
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
                  ? t("availableToOrder")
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
                orderable: offer.orderable,
                priceMinor: offer.priceMinor,
              }}
            />
          </div>
          <WhatsAppHelp label={t("whatsappHelp")} prefill={waPrefill} />
          <div className="mt-6">
            <ProductAccordions items={accordionItems} />
          </div>
        </div>
      }
      after={
        <>
          {storyMedia && copy.story ? (
            <ProductStory
              heading={catalogue.localize(copy.story.heading, locale)}
              body={catalogue.localize(copy.story.body, locale)}
              media={storyMedia}
              alt={catalogue.localize(storyMedia.alt, locale)}
            />
          ) : null}
          <RelatedPacks
            heading={t("inPacksTitle")}
            locale={locale}
            items={containingPacks.map((pack) => ({
              pack,
              title: catalogue.localize(pack.publicTitle, locale),
              summary:
                (pack.giftIds?.length ?? 0) > 0
                  ? tCoffrets("pieceCountGift", {
                      count: pack.componentIds.reduce(
                        (sum, id) => sum + (pack.componentQuantities?.[id] ?? 1),
                        0,
                      ),
                    })
                  : tCoffrets("pieceCount", {
                      count: pack.componentIds.reduce(
                        (sum, id) => sum + (pack.componentQuantities?.[id] ?? 1),
                        0,
                      ),
                    }),
              priceMinor: displayPrice(offers, pack.id),
              media:
                catalogue.getPrimaryMedia(pack, ["closed", "open"]) ??
                pack.media[0],
            }))}
          />
          {complements.length > 0 ? (
            <section className="space-y-6">
              <h2 className="heading-section text-espresso">
                {t("relatedTitle")}
              </h2>
              <div
                className={
                  complements.length === 1
                    ? "grid max-w-sm grid-cols-1 gap-4"
                    : "grid grid-cols-2 gap-4 md:gap-6"
                }
              >
                {complements.map((item) => (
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
          ) : null}
        </>
      }
    />
  );
}
