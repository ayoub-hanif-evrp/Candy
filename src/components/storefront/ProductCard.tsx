import { Price } from "@/components/ui/Price";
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
  const displayPrice =
    typeof priceMinor === "number"
      ? priceMinor
      : typeof product.priceMinor === "number"
        ? product.priceMinor
        : null;
  const target =
    href ??
    (product.kind === "pack"
      ? `/coffrets/${product.slug}`
      : `/produits/${product.slug}`);
  return (
    <article className={cn("group flex flex-col", className)}>
      <Link href={target} className="relative block no-underline">
        {media ? (
          <div className="relative aspect-square w-full overflow-hidden bg-canvas">
            <ProductImage
              media={media}
              alt={title}
              aspect="auto"
              fillParent
              sizes="(max-width: 768px) 50vw, 25vw"
              className={cn(
                "h-full w-full rounded-none bg-transparent",
                hoverMedia && "md:transition-opacity md:duration-200 md:group-hover:opacity-0",
              )}
              imgClassName="object-contain object-center"
            />
            {hoverMedia ? (
              <ProductImage
                media={hoverMedia}
                alt=""
                aspect="auto"
                fillParent
                sizes="(max-width: 768px) 50vw, 25vw"
                className="pointer-events-none hidden h-full w-full rounded-none bg-transparent opacity-0 transition-opacity duration-200 md:block md:group-hover:opacity-100"
                imgClassName="object-contain object-center"
              />
            ) : null}
          </div>
        ) : (
          <ProductMediaPlaceholder
            label={title}
            accent={product.kind === "pack" ? "berry" : "sand"}
          />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 pt-3">
        {meta ? <p className="text-xs text-muted">{meta}</p> : null}
        <h3 className="font-display text-[1.15rem] leading-snug text-espresso md:text-[1.25rem]">
          <Link href={target} className="no-underline transition-colors hover:text-brand">
            {title}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          {displayPrice != null ? (
            <Price
              minorUnits={displayPrice}
              locale={locale}
              size="sm"
              className="tabular-nums"
            />
          ) : (
            <span />
          )}
          {ctaLabel ? (
            <Link
              href={target}
              className="text-sm text-brand no-underline hover:underline"
            >
              {ctaLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
