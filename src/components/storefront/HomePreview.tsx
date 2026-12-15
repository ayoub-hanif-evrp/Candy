import { getLocale, getTranslations } from "next-intl/server";
import { buttonClassName } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CollectionCard } from "@/components/storefront/CollectionCard";
import { EditorialSplit } from "@/components/storefront/EditorialSplit";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductMediaPlaceholder } from "@/components/storefront/ProductMediaPlaceholder";
import { TrustStrip } from "@/components/storefront/TrustStrip";
import { FadeIn } from "@/components/motion/FadeIn";
import { getCatalogue } from "@/lib/catalogue";
import type { AppLocale } from "@/i18n/routing";

export async function HomePreview() {
  const t = await getTranslations();
  const locale = (await getLocale()) as AppLocale;
  const catalogue = getCatalogue();
  const collections = catalogue.listCollections();
  const boxes = catalogue.listBoxes();
  const products = catalogue.listProducts().slice(0, 2);
  const featured = catalogue.getProduct("box-hammam");

  return (
    <>
      <section className="ambient-canvas border-b border-border/70">
        <Container className="py-12 md:py-20 lg:py-24">
          <FadeIn>
            <EditorialSplit
              content={
                <div className="flex w-full max-w-xl flex-col gap-6">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted break-words">
                    {t("hero.eyebrow")}
                  </p>
                  <h1 className="font-display display-fluid text-espresso text-balance break-words">
                    {t("hero.headline")}
                  </h1>
                  <p className="font-arabic text-xl text-brand md:text-2xl">
                    {t("hero.arabicLine")}
                  </p>
                  <p className="text-base text-muted md:text-lg text-pretty">
                    {t("hero.description")}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href="#preview-featured"
                      className={buttonClassName("primary", "no-underline")}
                    >
                      {t("hero.cta")}
                    </a>
                    <a
                      href="#preview-collections"
                      className={buttonClassName("secondary", "no-underline")}
                    >
                      {t("hero.secondary")}
                    </a>
                  </div>
                </div>
              }
              media={
                <ProductMediaPlaceholder
                  label={t("hero.imageAlt")}
                  accent="berry"
                  aspect="wide"
                  className="min-h-[280px] shadow-[var(--shadow-lift)] md:min-h-[420px]"
                  note={t("featured.previewBadge")}
                />
              }
            />
          </FadeIn>
        </Container>
      </section>

      <Container className="py-10">
        <TrustStrip
          items={[t("trust.cod"), t("trust.family"), t("trust.guest")]}
        />
      </Container>

      <section id="preview-collections" className="scroll-mt-28 py-8 md:py-14">
        <Container className="space-y-10">
          <SectionHeading
            title={t("collections.title")}
            description={t("collections.subtitle")}
          />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((collection) => (
              <CollectionCard
                key={collection.id}
                collection={collection}
                locale={locale}
                title={catalogue.localize(collection.title, locale)}
                description={catalogue.localize(
                  collection.shortDescription,
                  locale,
                )}
                fromLabel={t("collections.from")}
              />
            ))}
          </div>
        </Container>
      </section>

      {featured ? (
        <section
          id="preview-featured"
          className="scroll-mt-28 border-y border-border bg-surface/70 py-12 md:py-20"
        >
          <Container>
            <EditorialSplit
              reverse
              content={
                <div className="flex max-w-xl flex-col gap-5">
                  <SectionHeading
                    eyebrow={t("featured.eyebrow")}
                    title={t("featured.title")}
                    description={t("featured.description")}
                  />
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">
                    {t("featured.previewBadge")}
                  </p>
                  <div>
                    <a
                      href="#preview-products"
                      className={buttonClassName("primary", "no-underline")}
                    >
                      {t("featured.cta")}
                    </a>
                  </div>
                </div>
              }
              media={
                <ProductMediaPlaceholder
                  label={catalogue.localize(featured.title, locale)}
                  accent="berry"
                  aspect="wide"
                  note={t("featured.previewBadge")}
                />
              }
            />
          </Container>
        </section>
      ) : null}

      <section id="preview-products" className="scroll-mt-28 py-12 md:py-16">
        <Container className="space-y-10">
          <SectionHeading
            title={locale === "ar" ? "عينات الكتالوج" : "Échantillon catalogue"}
            description={
              locale === "ar"
                ? "صناديق ومنتجات للمعاينة فقط — بدون تقييمات أو ادعاءات."
                : "Coffrets et produits de prévisualisation uniquement — sans notes ni allégations."
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...boxes.slice(0, 2), ...products].map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                title={catalogue.localize(product.title, locale)}
                description={catalogue.localize(
                  product.shortDescription,
                  locale,
                )}
                previewLabel={t("product.preview")}
                availabilityLabel={
                  product.availability === "preview"
                    ? t("product.preview")
                    : t("product.unavailable")
                }
              />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
