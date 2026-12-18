"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useCart } from "@/components/cart/CartProvider";
import { Container } from "@/components/ui/Container";
import { Button, buttonClassName } from "@/components/ui/Button";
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
  }, [hydrated, linesKey, locale, t, activeLines]);

  if (!hydrated) {
    return (
      <Container className="py-16">
        <p className="text-muted">{t("loading")}</p>
      </Container>
    );
  }

  if (activeLines.length === 0) {
    return (
      <Container className="space-y-6 py-16">
        <h1 className="font-display text-4xl text-espresso">{t("emptyTitle")}</h1>
        <p className="text-muted text-pretty">{t("emptyBody")}</p>
        <Link href="/boutique" className={buttonClassName("primary", "no-underline")}>
          {t("continueShopping")}
        </Link>
      </Container>
    );
  }

  return (
    <Container className="space-y-10 py-10 md:py-14">
      <div className="space-y-2">
        <h1 className="font-display text-4xl text-espresso md:text-5xl">
          {t("title")}
        </h1>
        <p className="text-sm text-muted">{t("codOnly")}</p>
      </div>

      <ul className="space-y-6">
        {activeLines.map(({ line, meta }) => {
          const quoteLine = quote?.lines.find((q) => q.id === line.id);
          return (
            <li
              key={line.id}
              className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-center"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-surface">
                {meta!.thumbSrc ? (
                  <Image
                    src={meta!.thumbSrc}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <Link
                  href={meta!.href}
                  className="font-medium text-espresso no-underline hover:text-brand"
                >
                  {meta!.title}
                </Link>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-sm text-muted">
                    {t("quantity")}
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={line.quantity}
                      onChange={(e) =>
                        setQuantity(line.id, Number(e.target.value))
                      }
                      className="ms-2 w-16 rounded-[var(--radius-sm)] border border-border bg-surface px-2 py-1 text-espresso"
                    />
                  </label>
                  <Button
                    type="button"
                    variant="text"
                    onClick={() => removeItem(line.id)}
                  >
                    {t("remove")}
                  </Button>
                </div>
              </div>
              <div className="text-sm font-medium text-brand tabular-nums">
                {quoteLine
                  ? formatMad(quoteLine.lineTotalMinor, locale)
                  : "—"}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-4 rounded-[var(--radius-md)] bg-surface p-5 hairline sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted">{t("subtotalHint")}</p>
          <p className="text-xl font-semibold text-espresso tabular-nums">
            {quote
              ? formatMad(quote.money.subtotalMinor, locale)
              : t("subtotalPending")}
          </p>
          {quoteError ? (
            <p className="mt-2 text-sm text-error">{quoteError}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/boutique"
            className={buttonClassName("secondary", "no-underline")}
          >
            {t("continueShopping")}
          </Link>
          <Link
            href="/commande"
            className={buttonClassName("primary", "no-underline")}
          >
            {t("checkout")}
          </Link>
        </div>
      </div>
    </Container>
  );
}
