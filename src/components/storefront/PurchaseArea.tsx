import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { AddToBagButton } from "@/components/cart/AddToBagButton";
import type { CartItemKind } from "@/lib/cart/types";
import { Price } from "@/components/ui/Price";
import type { AppLocale } from "@/i18n/routing";

type PurchaseAreaProps = {
  availabilityNote: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  className?: string;
  /** When set and orderable, shows add-to-bag. */
  offer?: {
    itemId: string;
    kind: CartItemKind;
    orderable: boolean;
    priceMinor: number | null;
  };
  locale?: AppLocale;
  codLabel?: string;
};

/**
 * Purchase panel — add-to-bag when commercially orderable; otherwise browse CTAs.
 */
export function PurchaseArea({
  availabilityNote,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  className,
  offer,
  locale = "fr",
  codLabel,
}: PurchaseAreaProps) {
  const canAdd = Boolean(offer?.orderable && offer.priceMinor != null);

  return (
    <div
      className={cn(
        "space-y-4 rounded-[var(--radius-md)] bg-surface p-5 hairline",
        className,
      )}
    >
      {canAdd && offer?.priceMinor != null ? (
        <Price minorUnits={offer.priceMinor} locale={locale} size="lg" />
      ) : null}
      <p className="text-sm text-muted text-pretty">{availabilityNote}</p>
      {codLabel ? (
        <p className="text-sm font-medium text-espresso">{codLabel}</p>
      ) : null}
      {canAdd && offer ? (
        <AddToBagButton itemId={offer.itemId} kind={offer.kind} />
      ) : (
        <div className="flex flex-wrap gap-3">
          <Link
            href={primaryHref}
            className={buttonClassName("primary", "no-underline")}
          >
            {primaryLabel}
          </Link>
          {secondaryLabel && secondaryHref ? (
            <Link
              href={secondaryHref}
              className={buttonClassName("secondary", "no-underline")}
            >
              {secondaryLabel}
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
