import { Price } from "@/components/ui/Price";
import { ProductMediaPlaceholder } from "@/components/storefront/ProductMediaPlaceholder";
import type { CollectionFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";

type CollectionCardProps = {
  collection: CollectionFixture;
  locale: AppLocale;
  title: string;
  description: string;
  fromLabel: string;
  href?: string;
  className?: string;
};

export function CollectionCard({
  collection,
  locale,
  title,
  description,
  fromLabel,
  href = "#preview-collections",
  className,
}: CollectionCardProps) {
  return (
    <a
      href={href}
      className={cn(
        "group flex flex-col gap-4 no-underline transition-transform duration-300 hover:-translate-y-0.5",
        className,
      )}
    >
      <ProductMediaPlaceholder
        label={title}
        accent={collection.accent}
        aspect="portrait"
      />
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-2xl text-espresso group-hover:text-brand">
          {title}
        </h3>
        <p className="text-sm text-muted text-pretty">{description}</p>
        <Price
          minorUnits={collection.fromPriceMinor}
          locale={locale}
          prefix={fromLabel}
          size="sm"
          className="mt-2"
        />
      </div>
    </a>
  );
}
