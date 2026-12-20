import { Check } from "lucide-react";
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
    <div className={cn("w-full space-y-3", className)}>
      {canAdd && offer?.priceMinor != null ? (
        <>
          <p className="inline-flex items-center gap-1.5 text-sm text-success">
            <Check className="size-4" strokeWidth={1.8} aria-hidden />
            {availabilityNote}
          </p>
          <AddToBagButton
            key={offer.itemId}
            itemId={offer.itemId}
            kind={offer.kind}
            priceMinor={offer.priceMinor}
          />
        </>
      ) : (
        <div className="space-y-3 rounded-[var(--radius-md)] border border-border bg-ivory/60 px-4 py-4">
          <p className="text-sm text-espresso text-pretty">{availabilityNote}</p>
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
