import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { AddToBagButton } from "@/components/cart/AddToBagButton";
import type { CartItemKind } from "@/lib/cart/types";

type PurchaseAreaProps = {
  availabilityNote: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  className?: string;
  offer?: {
    itemId: string;
    kind: CartItemKind;
    orderable: boolean;
    priceMinor: number | null;
  };
};

export function PurchaseArea({
  availabilityNote,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  className,
  offer,
}: PurchaseAreaProps) {
  const canAdd = Boolean(offer?.orderable && offer.priceMinor != null);

  return (
    <div className={cn("space-y-3", className)}>
      {canAdd && offer ? (
        <AddToBagButton itemId={offer.itemId} kind={offer.kind} />
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted text-pretty">{availabilityNote}</p>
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
        </div>
      )}
    </div>
  );
}
