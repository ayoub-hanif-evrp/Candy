import { Gift } from "lucide-react";
import { ProductImage } from "@/components/storefront/ProductImage";
import type {
  AccessoryFixture,
  CatalogueMedia,
  ProductFixture,
} from "@/fixtures/catalogue";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type PackContentProduct = {
  product: ProductFixture;
  title: string;
  typeLabel?: string;
  media?: CatalogueMedia;
};

type PackContentsListProps = {
  heading: string;
  countLabel: string;
  products: PackContentProduct[];
  gifts?: Array<{
    gift: AccessoryFixture;
    title: string;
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
      <h2 className="text-[0.95rem] font-medium text-espresso">{heading}</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {products.map(({ product, title, typeLabel, media }) => (
          <li key={product.id}>
            <Link
              href={`/produits/${product.slug}`}
              className="flex min-h-16 items-center gap-3 rounded-[var(--radius-md)] px-1 py-1.5 no-underline transition-colors hover:bg-ivory"
            >
              {media ? (
                <ProductImage
                  media={media}
                  alt={title}
                  preferThumb
                  aspect="auto"
                  className="size-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-ivory"
                  sizes="56px"
                />
              ) : (
                <div className="size-14 shrink-0 rounded-[var(--radius-sm)] bg-ivory" />
              )}
              <span className="min-w-0">
                <span className="block text-sm leading-snug text-espresso">
                  {title}
                </span>
                {typeLabel ? (
                  <span className="mt-0.5 block text-xs text-muted">
                    {typeLabel}
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
        {gifts.map(({ gift, title, giftLabel }) => (
          <li key={gift.id}>
            <div className="flex min-h-16 items-center gap-3 px-1 py-1.5">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-blush/50 text-brand">
                <Gift className="size-5" strokeWidth={1.6} aria-hidden />
              </div>
              <span className="min-w-0">
                <span className="block text-sm leading-snug text-espresso">
                  {title}
                </span>
                <span className="mt-0.5 block text-xs text-brand">
                  {giftLabel}
                </span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
