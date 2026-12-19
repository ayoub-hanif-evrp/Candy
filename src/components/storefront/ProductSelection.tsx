"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/storefront/ProductCard";
import type { CatalogueMedia, ProductFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type ProductItem = {
  product: ProductFixture;
  title: string;
  media: CatalogueMedia;
  hoverMedia?: CatalogueMedia;
  priceMinor: number | null;
  categoryLabel: string;
  inHammam?: boolean;
  featured?: boolean;
};

type FilterId = "all" | "body" | "hair" | "hammam";

type ProductSelectionProps = {
  title: string;
  shopLabel: string;
  locale: AppLocale;
  items: ProductItem[];
  filters: Array<{ id: FilterId; label: string }>;
};

export function ProductSelection({
  title,
  shopLabel,
  locale,
  items,
  filters,
}: ProductSelectionProps) {
  const tProduct = useTranslations("product");
  const [filter, setFilter] = useState<FilterId>("all");

  const visible = useMemo(() => {
    if (filter === "all") return items.filter((item) => item.featured);
    if (filter === "hair") {
      return items.filter((item) => item.product.category === "hair");
    }
    if (filter === "hammam") {
      return items.filter((item) => item.inHammam);
    }
    return items.filter((item) => item.product.category === "body");
  }, [filter, items]);

  const columns =
    visible.length >= 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : visible.length === 3
        ? "sm:grid-cols-2 lg:grid-cols-3"
        : "sm:grid-cols-2";

  return (
    <section id="soins" className="scroll-mt-28 py-12 md:py-16">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="heading-section text-espresso">{title}</h2>
          <Link
            href="/boutique"
            className="inline-flex items-center gap-1 text-sm text-brand no-underline hover:underline"
          >
            {shopLabel}
            <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.6} aria-hidden />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                "min-h-10 px-3 text-sm transition-colors",
                filter === item.id
                  ? "text-brand underline underline-offset-4"
                  : "text-muted hover:text-espresso",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className={cn("grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6", columns)}>
          {visible.map((item) => (
            <ProductCard
              key={item.product.id}
              product={item.product}
              locale={locale}
              title={item.title}
              media={item.media}
              hoverMedia={item.hoverMedia}
              priceMinor={item.priceMinor}
              meta={item.categoryLabel}
              href={`/produits/${item.product.slug}`}
              ctaLabel={tProduct("view")}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
