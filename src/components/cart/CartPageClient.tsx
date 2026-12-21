"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageCircle, Minus, Plus, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useCart } from "@/components/cart/CartProvider";
import { Container } from "@/components/ui/Container";
import { buttonClassName } from "@/components/ui/Button";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import type { QuoteResponse } from "@/lib/commerce/contracts";
import {
  formatWhatsAppOrderMessage,
  isLongWhatsAppMessage,
  whatsappChatUrl,
} from "@/lib/commerce/whatsapp";

type DisplayLine = {
  id: string;
  kind: "product" | "pack";
  title: string;
  thumbSrc?: string;
  href: string;
};

export function CartPageClient({
  displayLines,
  recipientDigits,
  recipientError,
}: {
  displayLines: DisplayLine[];
  recipientDigits: string | null;
  recipientError: "missing" | "invalid" | "disabled" | null;
}) {
  const t = useTranslations("cart");
  const tProduct = useTranslations("product");
  const locale = useLocale() as AppLocale;
  const { cart, setQuantity, removeItem, hydrated } = useCart();
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteKey, setQuoteKey] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");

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
          setQuoteKey(null);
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
          setQuoteKey(linesKey);
        } else {
          setQuote(null);
          setQuoteError(data.message ?? t("quoteError"));
          setQuoteKey(null);
        }
      } catch {
        if (!cancelled) {
          setQuote(null);
          setQuoteError(t("quoteError"));
          setQuoteKey(null);
        }
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, linesKey, locale, t]);

  const message = useMemo(() => {
    if (!quote) return "";
    return formatWhatsAppOrderMessage(
      locale,
      quote.lines.map((line) => ({
        kind: line.kind,
        title: locale === "ar" ? line.titleAr : line.titleFr,
        quantity: line.quantity,
        unitPriceMinor: line.unitPriceMinor,
        lineTotalMinor: line.lineTotalMinor,
      })),
      quote.money.subtotalMinor,
    );
  }, [quote, locale]);

  const staleQuote = quoteKey !== linesKey;
  const canOpen =
    Boolean(recipientDigits) &&
    Boolean(quote) &&
    !staleQuote &&
    staleLines.length === 0 &&
    activeLines.length > 0;
  const longMessage = message ? isLongWhatsAppMessage(message) : false;
  const chatHref =
    recipientDigits && canOpen
      ? whatsappChatUrl(recipientDigits, longMessage ? undefined : message)
      : undefined;

  async function copyMessage() {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopyState("ok");
    } catch {
      setCopyState("fail");
    }
  }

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
    <Container className="space-y-8 py-8 pb-28 md:py-10">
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
                <button type="button" className="text-brand" onClick={() => removeItem(line.id)}>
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
              <li key={line.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
                <Link href={meta!.href} className="relative h-24 w-24 shrink-0 overflow-hidden bg-canvas no-underline">
                  {meta!.thumbSrc ? (
                    <Image src={meta!.thumbSrc} alt="" fill className="object-contain" sizes="96px" />
                  ) : null}
                </Link>
                <div className="min-w-0 flex-1 space-y-2">
                  <Link href={meta!.href} className="font-medium text-espresso no-underline hover:text-brand">
                    {meta!.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {quoteLine ? formatMad(quoteLine.unitPriceMinor, locale) : "—"}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex h-11 items-center border border-border bg-surface" role="group" aria-label={t("quantity")}>
                      <button
                        type="button"
                        className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
                        onClick={() => setQuantity(line.id, Math.max(1, line.quantity - 1))}
                        disabled={line.quantity <= 1}
                        aria-label={tProduct("decrease")}
                      >
                        <Minus className="size-4" strokeWidth={1.6} aria-hidden />
                      </button>
                      <span className="min-w-8 text-center text-sm tabular-nums">{line.quantity}</span>
                      <button
                        type="button"
                        className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
                        onClick={() => setQuantity(line.id, Math.min(20, line.quantity + 1))}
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
                  {quoteLine ? formatMad(quoteLine.lineTotalMinor, locale) : "—"}
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="space-y-4 border border-border bg-ivory p-5 pb-28 pe-20 lg:sticky lg:top-28 lg:pb-5 lg:pe-5">
          <p className="text-sm text-muted">{t("subtotalHint")}</p>
          <p className="text-2xl font-medium text-brand tabular-nums">
            {quote ? formatMad(quote.money.subtotalMinor, locale) : t("subtotalPending")}
          </p>
          <p className="text-sm text-muted text-pretty">{t("codOnly")}</p>
          {quoteError ? <p className="text-sm text-error">{quoteError}</p> : null}
          {staleQuote && quote ? <p className="text-sm text-error">{t("priceChanged")}</p> : null}
          {recipientError ? (
            <p className="text-sm text-error">
              {recipientError === "disabled" ? t("orderDisabled") : t("whatsappMissing")}
            </p>
          ) : null}
          <div className="flex flex-col gap-3">
            {chatHref ? (
              <a
                href={chatHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClassName("primary", "no-underline w-full")}
              >
                <MessageCircle className="size-4" strokeWidth={1.6} aria-hidden />
                {t("checkout")}
              </a>
            ) : (
              <button type="button" disabled className={buttonClassName("primary", "w-full")}>
                <MessageCircle className="size-4" strokeWidth={1.6} aria-hidden />
                {t("checkout")}
              </button>
            )}
            <p className="pe-2 text-sm text-muted text-pretty">{t("whatsappHint")}</p>
            {longMessage ? <p className="text-sm text-muted">{t("longMessage")}</p> : null}
            <button
              type="button"
              className="min-h-11 text-sm text-brand disabled:opacity-40"
              disabled={!message}
              onClick={copyMessage}
            >
              {t("copyMessage")}
            </button>
            {copyState === "ok" ? <p className="text-sm text-success">{t("copyOk")}</p> : null}
            {copyState === "fail" ? (
              <label className="block text-sm">
                {t("copyFail")}
                <textarea readOnly value={message} className="mt-1 w-full rounded border border-border p-2 text-sm" />
              </label>
            ) : null}
            <Link href="/boutique" className={buttonClassName("secondary", "no-underline w-full")}>
              {t("continueShopping")}
            </Link>
          </div>
        </aside>
      </div>
    </Container>
  );
}
