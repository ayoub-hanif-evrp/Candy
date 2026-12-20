import { notFound } from "next/navigation";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { BrandEmblem } from "@/components/brand/BrandEmblem";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button, buttonClassName } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Price } from "@/components/ui/Price";
import { QuantityStepperDemo } from "@/components/ui/QuantityStepperDemo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Select } from "@/components/ui/Select";
import { TextInput } from "@/components/ui/TextInput";
import { CollectionCard } from "@/components/storefront/CollectionCard";
import { ProductCard } from "@/components/storefront/ProductCard";
import { TrustStrip } from "@/components/storefront/TrustStrip";
import { Link } from "@/i18n/navigation";
import { getCatalogue } from "@/lib/catalogue";
import { isDevLabEnabled } from "@/lib/dev-routes";
import type { AppLocale } from "@/i18n/routing";

const TOKENS = [
  ["canvas", "#F8F3E9"],
  ["surface", "#FFFDF8"],
  ["brand", "#781D38"],
  ["brand-deep", "#68132C"],
  ["rose", "#D58FA3"],
  ["blush", "#F5D6DD"],
  ["antique-gold", "#C9AA70"],
  ["espresso", "#35242A"],
  ["sand", "#D8B89A"],
  ["terracotta", "#C05335"],
  ["sage", "#6B7B61"],
] as const;

export default async function DesignLabPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!isDevLabEnabled()) notFound();

  const { locale: localeParam } = await params;
  setRequestLocale(localeParam);
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations();
  const catalogue = await getCatalogue();
  const collection = catalogue.listCollections()[0];
  const pack = catalogue.listPacks()[0];
  const product = catalogue.listProducts()[0];
  const collectionPack = collection
    ? catalogue.getPack(collection.packId)
    : undefined;
  const collectionMedia = collectionPack
    ? catalogue.getPrimaryMedia(collectionPack, ["closed", "open"])
    : undefined;
  const packMedia = pack
    ? catalogue.getPrimaryMedia(pack, ["closed", "open"])
    : undefined;
  const productMedia = product
    ? catalogue.getPrimaryMedia(product, ["primary"])
    : undefined;

  return (
    <div className="bg-canvas pb-20">
      <Container className="space-y-16 py-12">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            {t("designLab.devOnly")}
          </p>
          <SectionHeading
            title={t("designLab.title")}
            description={t("designLab.subtitle")}
          />
        </div>

        <section className="space-y-6">
          <h2 className="font-display text-2xl">{t("designLab.tokens")}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {TOKENS.map(([name, hex]) => (
              <div key={name} className="space-y-2">
                <div
                  className="aspect-[4/3] rounded-[var(--radius-sm)] hairline shadow-[var(--shadow-soft)]"
                  style={{ background: hex }}
                />
                <p className="text-sm font-medium text-espresso">{name}</p>
                <p className="text-xs text-muted">{hex}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-display text-2xl">{t("designLab.typography")}</h2>
          <div className="space-y-4 rounded-[var(--radius-md)] bg-surface p-6 hairline">
            <p className="font-display display-fluid text-espresso">
              Ancient rituals.
            </p>
            <p className="font-arabic text-2xl text-brand">
              طقوس الجمال بطريقتك
            </p>
            <p className="max-w-2xl text-base text-muted">
              Tabrima, Sqala blanche, Aker Fassi, savon beldi, ghassoul —
              rituels préparés à Casablanca.
            </p>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-display text-2xl">{t("designLab.brand")}</h2>
          <div className="flex flex-wrap items-center gap-10">
            <Wordmark size="lg" />
            <Wordmark size="md" tone="espresso" />
            <BrandEmblem className="size-24" />
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-display text-2xl">{t("designLab.buttons")}</h2>
          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="text">Text</Button>
            <Button loading>{t("forms.loading")}</Button>
            <Button disabled>{t("forms.disabled")}</Button>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-display text-2xl">{t("designLab.inputs")}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <TextInput
              label={t("forms.label")}
              placeholder={t("forms.placeholder")}
              name="valid"
            />
            <TextInput
              label={t("forms.label")}
              name="error"
              defaultValue="…"
              error={t("forms.error")}
            />
            <TextInput
              label={t("forms.label")}
              name="disabled"
              disabled
              placeholder={t("forms.disabled")}
            />
            <Select
              label="Ville"
              name="city"
              options={[
                { value: "casa", label: "Casablanca" },
                { value: "rabat", label: "Rabat" },
                { value: "marrakech", label: "Marrakech" },
              ]}
            />
            <QuantityStepperDemo
              label={t("product.quantity")}
              decreaseLabel={t("product.decrease")}
              increaseLabel={t("product.increase")}
            />
            <div className="flex items-end">
              <Price minorUnits={14900} locale={locale} size="lg" />
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-display text-2xl">{t("designLab.commerce")}</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {collection ? (
              <CollectionCard
                collection={collection}
                locale={locale}
                title={catalogue.localize(collection.title, locale)}
                description={catalogue.localize(
                  collection.shortDescription,
                  locale,
                )}
                media={collectionMedia}
              />
            ) : null}
            {pack ? (
              <ProductCard
                product={pack}
                locale={locale}
                title={catalogue.localize(pack.publicTitle, locale)}
                description={catalogue.localize(pack.shortDescription, locale)}
                previewLabel={t("product.preview")}
                availabilityLabel={t("product.preview")}
                media={packMedia}
                href="#packs"
              />
            ) : null}
            {product ? (
              <ProductCard
                product={product}
                locale={locale}
                title={catalogue.localize(product.title, locale)}
                description={catalogue.localize(
                  product.shortDescription,
                  locale,
                )}
                previewLabel={t("product.preview")}
                availabilityLabel={t("product.preview")}
                media={productMedia}
                href="#products"
              />
            ) : null}
          </div>
          <TrustStrip
            items={[t("trust.cod"), t("trust.casa"), t("trust.guest")]}
          />
          <EmptyState
            title={t("empty.title")}
            description={t("empty.description")}
            action={
              <Link
                href="/"
                className={buttonClassName("secondary", "no-underline")}
              >
                {t("empty.action")}
              </Link>
            }
          />
        </section>
      </Container>
    </div>
  );
}
