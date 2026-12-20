"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useCart } from "@/components/cart/CartProvider";
import { Container } from "@/components/ui/Container";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import type { QuoteResponse } from "@/lib/commerce/contracts";

type DisplayLine = {
  id: string;
  kind: "product" | "pack";
  title: string;
  thumbSrc?: string;
  href: string;
};

export function CartPageClient({
  displayLines,
}: {
  displayLines: DisplayLine[];
}) {
  const t = useTranslations("cart");
  const tProduct = useTranslations("product");
  const locale = useLocale() as AppLocale;
  const { cart, setQuantity, removeItem, hydrated } = useCart();
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const byId = useMemo(
    () => new Map(displayLines.map((line) => [line.id, line])),
    [displayLines],
  );

  const activeLines = cart.lines
    .map((line) => ({ line, meta: byId.get(line.id) }))
    .filter((entry) => entry.meta);
  const staleLines = cart.lines.filter((line) => !byId.has(line.id));

  const linesKey = cart.lines
    .map((line) => `${line.id}:${line.quantity}`)
    .join("|");

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!hydrated || activeLines.length === 0) {
        if (!cancelled) {
          setQuote(null);
          setQuoteError(null);
        }
        return;
      }
      try {
        const res = await fetch("/api/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lines: activeLines.map(({ line }) => ({
              id: line.id,
              kind: line.kind,
              quantity: line.quantity,
            })),
            locale,
          }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (data.ok) {
          setQuote(data);
          setQuoteError(null);
        } else {
          setQuote(null);
          setQuoteError(data.message ?? t("quoteError"));
        }
      } catch {
        if (!cancelled) {
          setQuote(null);
          setQuoteError(t("quoteError"));
        }
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // linesKey captures cart identity; activeLines is rebuilt every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, linesKey, locale, t]);

  if (!hydrated) {
    return (
      <Container className="py-16">
        <p className="text-muted">{t("loading")}</p>
      </Container>
    );
  }

  if (activeLines.length === 0 && staleLines.length === 0) {
    return (
      <Container className="space-y-6 py-16">
        <h1 className="heading-page text-espresso">{t("emptyTitle")}</h1>
        <p className="text-muted text-pretty">{t("emptyBody")}</p>
        <Link href="/boutique" className={buttonClassName("primary", "no-underline")}>
          {t("continueShopping")}
        </Link>
      </Container>
    );
  }

  return (
    <Container className="space-y-8 py-8 md:py-10">
      <div className="space-y-2">
        <h1 className="heading-page text-espresso">{t("title")}</h1>
        <p className="text-sm text-muted">{t("codOnly")}</p>
      </div>

      {staleLines.length > 0 ? (
        <div className="rounded-[var(--radius-md)] border border-border bg-ivory p-4">
          <p className="font-medium text-espresso">{t("staleTitle")}</p>
          <p className="mt-1 text-sm text-muted">{t("staleBody")}</p>
          <ul className="mt-3 space-y-2">
            {staleLines.map((line) => (
              <li key={line.id} className="flex items-center justify-between gap-3 text-sm">
                <span>{line.id}</span>
                <button
                  type="button"
                  className="text-brand"
                  onClick={() => removeItem(line.id)}
                >
                  {t("remove")}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <ul className="divide-y divide-border border-y border-border">
          {activeLines.map(({ line, meta }) => {
            const quoteLine = quote?.lines.find((q) => q.id === line.id);
            return (
              <li
                key={line.id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
              >
                <Link
                  href={meta!.href}
                  className="relative h-24 w-24 shrink-0 overflow-hidden bg-canvas no-underline"
                >
                  {meta!.thumbSrc ? (
                    <Image
                      src={meta!.thumbSrc}
                      alt=""
                      fill
                      className="object-contain"
                      sizes="96px"
                    />
                  ) : null}
                </Link>
                <div className="min-w-0 flex-1 space-y-2">
                  <Link
                    href={meta!.href}
                    className="font-medium text-espresso no-underline hover:text-brand"
                  >
                    {meta!.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {quoteLine
                      ? formatMad(quoteLine.unitPriceMinor, locale)
                      : "—"}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <div
                      className="inline-flex h-11 items-center border border-border bg-surface"
                      role="group"
                      aria-label={t("quantity")}
                    >
                      <button
                        type="button"
                        className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
                        onClick={() =>
                          setQuantity(line.id, Math.max(1, line.quantity - 1))
                        }
                        disabled={line.quantity <= 1}
                        aria-label={tProduct("decrease")}
                      >
                        <Minus className="size-4" strokeWidth={1.6} aria-hidden />
                      </button>
                      <span className="min-w-8 text-center text-sm tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
                        onClick={() =>
                          setQuantity(line.id, Math.min(20, line.quantity + 1))
                        }
                        disabled={line.quantity >= 20}
                        aria-label={tProduct("increase")}
                      >
                        <Plus className="size-4" strokeWidth={1.6} aria-hidden />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-brand"
                      onClick={() => removeItem(line.id)}
                    >
                      <Trash2 className="size-4" strokeWidth={1.6} aria-hidden />
                      {t("remove")}
                    </button>
                  </div>
                </div>
                <div className="text-sm font-medium text-brand tabular-nums sm:text-end">
                  {quoteLine
                    ? formatMad(quoteLine.lineTotalMinor, locale)
                    : "—"}
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="space-y-4 border border-border bg-ivory p-5 lg:sticky lg:top-28">
          <p className="text-sm text-muted">{t("subtotalHint")}</p>
          <p className="text-2xl font-medium text-brand tabular-nums">
            {quote
              ? formatMad(quote.money.subtotalMinor, locale)
              : t("subtotalPending")}
          </p>
          <p className="text-sm text-muted text-pretty">{t("codOnly")}</p>
          {quoteError ? (
            <p className="text-sm text-error">{quoteError}</p>
          ) : null}
          <div className="flex flex-col gap-3">
            {staleLines.length > 0 ? (
              <p className="text-sm text-error">{t("staleBody")}</p>
            ) : (
              <Link
                href="/commande"
                className={buttonClassName("primary", "no-underline w-full")}
              >
                {t("checkout")}
              </Link>
            )}
            <Link
              href="/boutique"
              className={buttonClassName("secondary", "no-underline w-full")}
            >
              {t("continueShopping")}
            </Link>
          </div>
        </aside>
      </div>
    </Container>
  );
}
