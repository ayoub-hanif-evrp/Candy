import { Price } from "@/components/ui/Price";
import { ProductMediaPlaceholder } from "@/components/storefront/ProductMediaPlaceholder";
import type { ProductFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";

type ProductCardProps = {
  product: ProductFixture;
  locale: AppLocale;
  title: string;
  description: string;
  previewLabel: string;
  availabilityLabel: string;
  href?: string;
  className?: string;
};

export function ProductCard({
  product,
  locale,
  title,
  description,
  previewLabel,
  availabilityLabel,
  href = "#preview-featured",
  className,
}: ProductCardProps) {
  return (
    <article
      className={cn(
        "group flex flex-col gap-4 rounded-[var(--radius-md)] bg-surface p-3 hairline",
        className,
      )}
    >
      <a href={href} className="block no-underline">
        <ProductMediaPlaceholder
          label={title}
          accent={product.kind === "box" ? "berry" : "sand"}
          note={previewLabel}
        />
      </a>
      <div className="flex flex-1 flex-col gap-2 px-1 pb-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl text-espresso">
            <a href={href} className="no-underline hover:text-brand">
              {title}
            </a>
          </h3>
          <Price minorUnits={product.priceMinor} locale={locale} size="sm" />
        </div>
        <p className="text-sm text-muted text-pretty">{description}</p>
        <p className="mt-auto pt-2 text-xs uppercase tracking-[0.14em] text-muted">
          {availabilityLabel}
        </p>
      </div>
    </article>
  );
}
