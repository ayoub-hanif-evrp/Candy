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
  description: string;
  previewLabel: string;
  availabilityLabel: string;
  media?: CatalogueMedia;
  hoverMedia?: CatalogueMedia;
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
  media,
  hoverMedia,
  href,
  className,
}: ProductCardProps) {
  const target =
    href ??
    (product.kind === "pack"
      ? `/coffrets/${product.slug}`
      : `/produits/${product.slug}`);

  return (
    <article
      className={cn(
        "group flex flex-col gap-4 rounded-[var(--radius-md)] bg-surface/90 p-3 hairline shadow-[var(--shadow-soft)] transition duration-500 hover:shadow-[var(--shadow-lift)]",
        className,
      )}
    >
      <Link href={target} className="relative block no-underline">
        {media ? (
          <div className="relative aspect-square overflow-hidden rounded-[var(--radius-md)] bg-blush/30">
            <ProductImage
              media={media}
              alt={title}
              preferThumb
              aspect="auto"
              sizes="(max-width: 768px) 50vw, 33vw"
              className={cn(
                "absolute inset-0 h-full w-full rounded-none",
                hoverMedia &&
                  "transition-opacity duration-500 md:group-hover:opacity-0",
              )}
            />
            {hoverMedia ? (
              <ProductImage
                media={hoverMedia}
                alt=""
                preferThumb
                aspect="auto"
                sizes="(max-width: 768px) 50vw, 33vw"
                className="pointer-events-none absolute inset-0 hidden h-full w-full rounded-none opacity-0 transition-opacity duration-500 md:block md:group-hover:opacity-100"
              />
            ) : null}
          </div>
        ) : (
          <ProductMediaPlaceholder
            label={title}
            accent={product.kind === "pack" ? "berry" : "sand"}
            note={previewLabel}
          />
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 px-1 pb-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl text-espresso">
            <Link href={target} className="no-underline hover:text-brand">
              {title}
            </Link>
          </h3>
          {typeof product.priceMinor === "number" ? (
            <Price minorUnits={product.priceMinor} locale={locale} size="sm" />
          ) : null}
        </div>
        <p className="text-sm text-muted text-pretty">{description}</p>
        <p className="mt-auto pt-2 text-xs uppercase tracking-[0.14em] text-muted">
          {availabilityLabel}
        </p>
      </div>
    </article>
  );
}
