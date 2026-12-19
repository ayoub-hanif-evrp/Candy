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
  products,
  gifts = [],
  className,
}: PackContentsListProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <h2 className="text-sm font-medium text-espresso">{heading}</h2>
      <ul className="divide-y divide-border border-y border-border">
        {products.map(({ product, title, media }) => (
          <li key={product.id}>
            <Link
              href={`/produits/${product.slug}`}
              className="flex items-center gap-3 py-3 no-underline"
            >
              {media ? (
                <ProductImage
                  media={media}
                  alt={title}
                  preferThumb
                  aspect="square"
                  className="size-14 shrink-0 bg-ivory"
                  sizes="56px"
                />
              ) : (
                <div className="size-14 shrink-0 bg-ivory" />
              )}
              <p className="text-sm text-espresso">{title}</p>
            </Link>
          </li>
        ))}
        {gifts.map(({ gift, title, giftLabel }) => (
          <li key={gift.id} className="flex items-center gap-3 py-3">
            <div className="flex size-14 shrink-0 items-center justify-center bg-ivory text-xs text-brand">
              {giftLabel}
            </div>
            <p className="text-sm text-espresso">{title}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
