import { ProductImage } from "@/components/storefront/ProductImage";
import { ProductMediaPlaceholder } from "@/components/storefront/ProductMediaPlaceholder";
import type { CatalogueMedia, CollectionFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type CollectionCardProps = {
  collection: CollectionFixture;
  locale: AppLocale;
  title: string;
  description: string;
  media?: CatalogueMedia;
  href?: string;
  className?: string;
};

export function CollectionCard({
  collection,
  title,
  description,
  media,
  href,
  className,
}: CollectionCardProps) {
  const target = href ?? collection.href ?? `/collections/${collection.slug}`;

  return (
    <Link
      href={target}
      className={cn(
        "group flex flex-col gap-4 no-underline transition-transform duration-300 hover:-translate-y-0.5",
        className,
      )}
    >
      {media ? (
        <ProductImage
          media={media}
          alt={title}
          aspect="portrait"
          preferThumb
          sizes="(max-width: 768px) 50vw, 33vw"
        />
      ) : (
        <ProductMediaPlaceholder
          label={title}
          accent={collection.accent}
          aspect="portrait"
        />
      )}
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-2xl text-espresso group-hover:text-brand">
          {title}
        </h3>
        <p className="text-sm text-muted text-pretty">{description}</p>
      </div>
    </Link>
  );
}
