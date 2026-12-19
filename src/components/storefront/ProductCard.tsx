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
  /** Resolved commercial price (DB overlay) — preferred over fixture. */
  priceMinor?: number | null;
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
  priceMinor,
  media,
  hoverMedia,
  href,
  className,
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
    <article className={cn("group flex flex-col gap-3", className)}>
      <Link href={target} className="relative block no-underline">
        {media ? (
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border/40 bg-canvas sm:max-h-[15rem] md:max-h-[16rem]">
            <ProductImage
              media={media}
              alt={title}
              aspect="auto"
              sizes="(max-width: 768px) 50vw, 33vw"
              className={cn(
                "absolute inset-0 h-full w-full rounded-2xl bg-transparent transition duration-500 group-hover:scale-[1.02]",
                hoverMedia && "md:group-hover:opacity-0",
              )}
              imgClassName="object-contain object-center p-3"
            />
            {hoverMedia ? (
              <ProductImage
                media={hoverMedia}
                alt=""
                aspect="auto"
                sizes="(max-width: 768px) 50vw, 33vw"
                className="pointer-events-none absolute inset-0 hidden h-full w-full rounded-2xl bg-transparent opacity-0 transition-opacity duration-500 md:block md:group-hover:opacity-100"
                imgClassName="object-contain object-center p-3"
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
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-lg leading-snug text-espresso md:text-xl">
            <Link
              href={target}
              className="no-underline transition hover:text-brand"
            >
              {title}
            </Link>
          </h3>
          {displayPrice != null ? (
            <Price
              minorUnits={displayPrice}
              locale={locale}
              size="sm"
              className="shrink-0 tabular-nums"
            />
          ) : null}
        </div>
        <p className="text-sm leading-relaxed text-muted text-pretty">
          {description}
        </p>
        <p className="mt-auto pt-1 text-[0.65rem] uppercase tracking-[0.16em] text-muted/80">
          {availabilityLabel}
        </p>
      </div>
    </article>
  );
}
