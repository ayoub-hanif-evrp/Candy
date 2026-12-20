import { ProductCard } from "@/components/storefront/ProductCard";
import type { CatalogueMedia, PackFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";

export type RelatedPackItem = {
  pack: PackFixture;
  title: string;
  summary: string;
  priceMinor: number | null;
  media?: CatalogueMedia;
};

export function RelatedPacks({
  heading,
  items,
  locale,
}: {
  heading: string;
  items: RelatedPackItem[];
  locale: AppLocale;
}) {
  if (items.length === 0) return null;

  const columns =
    items.length === 1
      ? "max-w-sm grid-cols-1"
      : items.length === 2
        ? "max-w-3xl grid-cols-2"
        : "grid-cols-2 lg:grid-cols-3";

  return (
    <section className="space-y-6">
      <h2 className="heading-section text-espresso">{heading}</h2>
      <div className={`grid gap-4 md:gap-6 ${columns}`}>
        {items.map((item) => (
          <ProductCard
            key={item.pack.id}
            product={item.pack}
            locale={locale}
            title={item.title}
            meta={item.summary}
            priceMinor={item.priceMinor}
            media={item.media}
            href={`/coffrets/${item.pack.slug}`}
          />
        ))}
      </div>
    </section>
  );
}
