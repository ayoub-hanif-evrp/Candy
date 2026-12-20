"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/components/cart/CartProvider";
import { Price } from "@/components/ui/Price";
import type { AppLocale } from "@/i18n/routing";
import { CART_MAX_QTY_PER_LINE } from "@/lib/cart/types";
import type { CartItemKind } from "@/lib/cart/types";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type AddToBagButtonProps = {
  itemId: string;
  kind: CartItemKind;
  priceMinor: number;
  disabled?: boolean;
};

export function AddToBagButton({
  itemId,
  kind,
  priceMinor,
  disabled,
}: AddToBagButtonProps) {
  const t = useTranslations("cart");
  const tProduct = useTranslations("product");
  const locale = useLocale() as AppLocale;
  const { addItem, cart, hydrated } = useCart();
  const [added, setAdded] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [pending, setPending] = useState(false);
  const [sticky, setSticky] = useState(false);
  const controlsRef = useRef<HTMLDivElement>(null);

  const inCart =
    cart.lines.find((line) => line.id === itemId)?.quantity ?? 0;
  const remaining = Math.max(0, CART_MAX_QTY_PER_LINE - inCart);
  const maxSelectable = Math.max(1, remaining);
  const selectedQuantity = Math.min(quantity, maxSelectable);

  useEffect(() => {
    const node = controlsRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setSticky(!entry?.isIntersecting);
      },
      { threshold: 0.15, rootMargin: "-8px 0px 0px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (disabled) return null;

  function changeQuantity(next: number) {
    setQuantity(next);
    setAdded(false);
    setMessage(null);
  }

  function submit() {
    if (pending) return;
    setPending(true);
    const result = addItem(itemId, kind, selectedQuantity);
    if (result.ok) {
      setAdded(true);
      setMessage(t("addedLive", { count: result.added }));
    } else if (result.reason === "max_qty") {
      setAdded(false);
      setMessage(t("maxReached"));
    } else {
      setAdded(false);
      setMessage(t("addRejected"));
    }
    window.setTimeout(() => setPending(false), 400);
  }

  const controls = (compact: boolean) => (
    <div
      className={cn(
        "grid w-full items-stretch gap-2",
        compact
          ? "grid-cols-[auto_minmax(0,1fr)]"
          : "grid-cols-1 min-[360px]:grid-cols-[minmax(104px,116px)_minmax(0,1fr)]",
      )}
    >
      {compact ? (
        <span className="inline-flex min-h-[3.15rem] items-center px-2 text-sm tabular-nums text-espresso">
          {selectedQuantity}
        </span>
      ) : (
        <div
          className="inline-flex min-h-[3.15rem] items-center justify-between rounded-[var(--radius-sm)] border border-border bg-surface md:min-h-[3.35rem]"
          role="group"
          aria-label={tProduct("quantity")}
          data-testid="qty-stepper"
        >
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
            onClick={() => changeQuantity(Math.max(1, selectedQuantity - 1))}
            disabled={selectedQuantity <= 1}
            aria-label={tProduct("decrease")}
          >
            <Minus className="size-4" strokeWidth={1.6} aria-hidden />
          </button>
          <span className="min-w-6 text-center text-sm font-medium tabular-nums">
            {selectedQuantity}
          </span>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
            onClick={() =>
              changeQuantity(Math.min(maxSelectable, selectedQuantity + 1))
            }
            disabled={selectedQuantity >= maxSelectable || remaining < 1}
            aria-label={tProduct("increase")}
          >
            <Plus className="size-4" strokeWidth={1.6} aria-hidden />
          </button>
        </div>
      )}
      <button
        type="button"
        data-testid={compact ? "add-to-bag-sticky" : "add-to-bag"}
        className="inline-flex min-h-[3.15rem] items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-brand px-3 text-sm font-medium text-surface transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:bg-brand disabled:text-surface disabled:opacity-100 md:min-h-[3.35rem] md:px-5"
        onClick={submit}
        disabled={pending || remaining < 1}
        aria-busy={!hydrated}
      >
        <ShoppingBag className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
        <span className="truncate">
          {remaining < 1 ? t("maxReached") : added ? t("added") : t("add")}
        </span>
      </button>
    </div>
  );

  return (
    <div className="w-full space-y-3">
      <div ref={controlsRef} id="purchase-controls">
        {controls(false)}
      </div>
      <div className="sr-only" aria-live="polite">
        {message}
      </div>
      {added ? (
        <Link
          href="/panier"
          className="inline-flex min-h-11 items-center text-sm text-brand no-underline hover:underline"
        >
          {t("viewBag")}
        </Link>
      ) : null}
      {message && !added ? (
        <p className="text-sm text-muted">{message}</p>
      ) : null}

      {sticky ? (
        <div
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-canvas/95 px-[var(--candy-gutter)] py-2 backdrop-blur-md md:hidden"
          style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto flex max-w-[var(--candy-max)] items-center gap-3">
            <Price
              minorUnits={priceMinor}
              locale={locale}
              className="shrink-0 text-base font-medium"
            />
            <div className="min-w-0 flex-1">{controls(true)}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
