"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCart } from "@/components/cart/CartProvider";
import type { CartItemKind } from "@/lib/cart/types";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

export function AddToBagButton({
  itemId,
  kind,
  disabled,
}: {
  itemId: string;
  kind: CartItemKind;
  disabled?: boolean;
}) {
  const t = useTranslations("cart");
  const tProduct = useTranslations("product");
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);

  if (disabled) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div
          className="inline-flex h-[3.25rem] items-center border border-border bg-surface"
          role="group"
          aria-label={tProduct("quantity")}
        >
          <button
            type="button"
            className="inline-flex size-12 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            aria-label={tProduct("decrease")}
          >
            <Minus className="size-4" strokeWidth={1.6} aria-hidden />
          </button>
          <span className="min-w-8 text-center text-sm font-medium tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            className="inline-flex size-12 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
            onClick={() => setQuantity((value) => Math.min(10, value + 1))}
            disabled={quantity >= 10}
            aria-label={tProduct("increase")}
          >
            <Plus className="size-4" strokeWidth={1.6} aria-hidden />
          </button>
        </div>
        <button
          type="button"
          className={cn(
            "inline-flex h-[3.25rem] flex-1 items-center justify-center gap-2 bg-brand px-5 text-sm font-medium text-surface transition-colors hover:bg-brand-deep",
          )}
          onClick={() => {
            addItem(itemId, kind, quantity);
            setAdded(true);
          }}
        >
          <ShoppingBag className="size-4" strokeWidth={1.6} aria-hidden />
          {added ? t("added") : t("add")}
        </button>
      </div>
      {added ? (
        <Link href="/panier" className="inline-flex text-sm text-brand no-underline hover:underline">
          {t("viewBag")}
        </Link>
      ) : null}
    </div>
  );
}
