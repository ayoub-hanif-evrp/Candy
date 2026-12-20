import { Price } from "@/components/ui/Price";
import { HoverCrossfade } from "@/components/storefront/HoverCrossfade";
import { ProductImage } from "@/components/storefront/ProductImage";
import { ProductMediaPlaceholder } from "@/components/storefront/ProductMediaPlaceholder";
import type { CatalogueMedia, PackFixture, ProductFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type ProductCardProps = {
  product: ProductFixture | PackFixture;
  locale: AppLocale;
  title: string;
  description?: string;
  previewLabel?: string;
  availabilityLabel?: string;
  priceMinor?: number | null;
  media?: CatalogueMedia;
  hoverMedia?: CatalogueMedia;
  href?: string;
  className?: string;
  meta?: string;
  ctaLabel?: string;
};

export function ProductCard({
  product,
  locale,
  title,
  priceMinor,
  media,
  hoverMedia,
  href,
  className,
  meta,
  ctaLabel,
}: ProductCardProps) {
  const displayPrice = typeof priceMinor === "number" ? priceMinor : null;
  const target =
    href ??
    (product.kind === "pack"
      ? `/coffrets/${product.slug}`
      : `/produits/${product.slug}`);
  const sizes = "(max-width: 768px) 50vw, 25vw";

  return (
    <article className={cn("group h-full", className)}>
      <Link
        href={target}
        className="flex h-full flex-col no-underline outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
      >
        {media ? (
          <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-md)] bg-canvas">
            <ProductImage
              media={media}
              alt={title}
              aspect="auto"
              fillParent
              sizes={sizes}
              className={cn(
                "h-full w-full rounded-none bg-transparent",
                hoverMedia &&
                  "transition-opacity duration-200 [@media(hover:hover)]:group-hover:opacity-0",
              )}
              imgClassName="object-contain object-center"
            />
            {hoverMedia ? (
              <HoverCrossfade media={hoverMedia} sizes={sizes} />
            ) : null}
          </div>
        ) : (
          <ProductMediaPlaceholder
            label={title}
            accent={product.kind === "pack" ? "berry" : "sand"}
          />
        )}
        <div className="flex flex-1 flex-col gap-1 pt-3">
          {meta ? <p className="text-xs text-muted">{meta}</p> : null}
          <h3 className="font-display text-[1.15rem] leading-snug text-espresso transition-colors group-hover:text-brand md:text-[1.25rem]">
            {title}
          </h3>
          <div className="mt-auto flex items-end justify-between gap-3 pt-1">
            {displayPrice != null ? (
              <Price minorUnits={displayPrice} locale={locale} size="sm" />
            ) : (
              <span />
            )}
            {ctaLabel ? (
              <span className="text-sm text-brand">{ctaLabel}</span>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
}
