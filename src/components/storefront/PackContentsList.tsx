import { ProductImage } from "@/components/storefront/ProductImage";
import type { AccessoryFixture, CatalogueMedia, ProductFixture } from "@/fixtures/catalogue";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type PackContentProduct = {
  product: ProductFixture;
  title: string;
  description?: string;
  media?: CatalogueMedia;
};

type PackContentsListProps = {
  heading: string;
  countLabel: string;
  products: PackContentProduct[];
  gifts?: Array<{
    gift: AccessoryFixture;
    title: string;
    description?: string;
    giftLabel: string;
  }>;
  className?: string;
};

export function PackContentsList({
  heading,
  countLabel,
  products,
  gifts = [],
  className,
}: PackContentsListProps) {
  return (
    <div className={cn("space-y-5", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl text-espresso md:text-3xl">
          {heading}
        </h2>
        <p className="text-xs uppercase tracking-[0.14em] text-muted">
          {countLabel}
        </p>
      </div>
      <ul className="space-y-3">
        {products.map(({ product, title, description, media }) => (
          <li key={product.id}>
            <Link
              href={`/produits/${product.slug}`}
              className="flex gap-4 rounded-[var(--radius-md)] bg-surface p-3 no-underline hairline transition-colors hover:bg-blush/30"
            >
              {media ? (
                <ProductImage
                  media={media}
                  alt={title}
                  preferThumb
                  aspect="square"
                  className="size-16 shrink-0 rounded-[var(--radius-sm)]"
                  sizes="64px"
                />
              ) : (
                <div className="size-16 shrink-0 rounded-[var(--radius-sm)] bg-blush/40" />
              )}
              <div className="min-w-0 flex-1 space-y-1 py-0.5">
                <p className="font-display text-lg text-espresso">{title}</p>
                {description ? (
                  <p className="text-sm text-muted text-pretty">{description}</p>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
        {gifts.map(({ gift, title, description, giftLabel }) => (
          <li
            key={gift.id}
            className="flex gap-4 rounded-[var(--radius-md)] bg-canvas/80 p-3 hairline"
          >
            <div className="flex size-16 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-blush/50 text-xs uppercase tracking-[0.12em] text-brand">
              {giftLabel}
            </div>
            <div className="min-w-0 flex-1 space-y-1 py-0.5">
              <p className="font-display text-lg text-espresso">{title}</p>
              {description ? (
                <p className="text-sm text-muted text-pretty">{description}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
