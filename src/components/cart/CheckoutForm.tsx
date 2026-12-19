"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import type { QuoteResponse } from "@/lib/commerce/contracts";

type Zone = {
  key: string;
  labelFr: string;
  labelAr: string;
  feeMinor: number;
};

function getIdempotencyKey(): string {
  const key = "candy.checkout.idempotency";
  try {
    const existing = sessionStorage.getItem(key);
    if (existing) return existing;
    const next = crypto.randomUUID();
    sessionStorage.setItem(key, next);
    return next;
  } catch {
    return crypto.randomUUID();
  }
}

function clearIdempotencyKey() {
  try {
    sessionStorage.removeItem("candy.checkout.idempotency");
  } catch {
    /* ignore */
  }
}

export function CheckoutForm({
  lineTitles,
}: {
  lineTitles: Record<string, string>;
}) {
  const t = useTranslations("checkout");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const { cart, clear, hydrated } = useCart();

  const [zones, setZones] = useState<Zone[]>([]);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [zoneKey, setZoneKey] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const lines = useMemo(
    () =>
      cart.lines.map((line) => ({
        id: line.id,
        kind: line.kind,
        quantity: line.quantity,
      })),
    [cart.lines],
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/zones")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const nextZones = (data.zones ?? []) as Zone[];
        setZones(nextZones);
        setZoneKey((current) => current || nextZones[0]?.key || "");
      })
      .catch(() => {
        if (!cancelled) setZones([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const linesKey = lines.map((l) => `${l.id}:${l.quantity}`).join("|");

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!hydrated || lines.length === 0 || !zoneKey) {
        if (!cancelled) setQuote(null);
        return;
      }
      try {
        const res = await fetch("/api/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lines, zoneKey, locale }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (data.ok) {
          setQuote(data);
          setError(null);
        } else {
          setQuote(null);
          setError(
            data.code === "RATE_LIMITED"
              ? t("errorRateLimited")
              : (data.message ?? t("errorGeneric")),
          );
        }
      } catch {
        if (!cancelled) setError(t("errorGeneric"));
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [hydrated, lines, linesKey, zoneKey, locale, t]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (customerName.trim().length < 2) nextErrors.name = t("errorName");
    if (phone.trim().length < 8) nextErrors.phone = t("errorPhone");
    if (!zoneKey) nextErrors.city = t("errorCity");
    if (address.trim().length < 5) nextErrors.address = t("errorAddress");
    if (!noticeAccepted) nextErrors.notice = t("errorNotice");
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !quote) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines,
          delivery: {
            customerName,
            phone,
            zoneKey,
            address,
            note,
            noticeAccepted: true,
          },
          quoteFingerprint: quote.fingerprint,
          expectedTotalMinor: quote.money.totalMinor,
          idempotencyKey: getIdempotencyKey(),
          locale,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        if (data.code === "REQUOTE_REQUIRED") {
          setError(t("requoteRequired"));
        } else {
          setError(data.message ?? t("errorGeneric"));
        }
        setSubmitting(false);
        return;
      }
      clear();
      clearIdempotencyKey();
      try {
        sessionStorage.setItem(
          "candy.receipt.token",
          data.receiptToken,
        );
      } catch {
        /* ignore */
      }
      router.push(`/commande/confirmation?ref=${encodeURIComponent(data.publicRef)}`);
    } catch {
      setError(t("errorNetwork"));
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return <p className="text-muted">{t("loading")}</p>;
  }

  if (lines.length === 0) {
    return (
      <p className="text-muted">
        {t("emptyCart")}{" "}
        <a href={`/${locale}/panier`} className="text-brand underline">
          {t("backToBag")}
        </a>
      </p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]"
      noValidate
    >
      <div className="space-y-5">
        <h2 className="font-display text-2xl text-espresso">{t("deliveryTitle")}</h2>

        <label className="block space-y-1.5 text-sm">
          <span className="text-espresso">{t("name")}</span>
          <input
            required
            autoComplete="name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2.5 text-espresso"
          />
          {fieldErrors.name ? (
            <span className="text-sm text-error">{fieldErrors.name}</span>
          ) : null}
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="text-espresso">{t("phone")}</span>
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t("phonePlaceholder")}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2.5 text-espresso"
          />
          {fieldErrors.phone ? (
            <span className="text-sm text-error">{fieldErrors.phone}</span>
          ) : null}
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="text-espresso">{t("city")}</span>
          <select
            required
            value={zoneKey}
            onChange={(e) => setZoneKey(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2.5 text-espresso"
          >
            {zones.map((zone) => (
              <option key={zone.key} value={zone.key}>
                {locale === "ar" ? zone.labelAr : zone.labelFr} —{" "}
                {formatMad(zone.feeMinor, locale)}
              </option>
            ))}
          </select>
          {fieldErrors.city ? (
            <span className="text-sm text-error">{fieldErrors.city}</span>
          ) : null}
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="text-espresso">{t("address")}</span>
          <textarea
            required
            autoComplete="street-address"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2.5 text-espresso"
          />
          {fieldErrors.address ? (
            <span className="text-sm text-error">{fieldErrors.address}</span>
          ) : null}
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="text-espresso">{t("note")}</span>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2.5 text-espresso"
          />
        </label>

        <label className="flex items-start gap-3 text-sm text-espresso">
          <input
            type="checkbox"
            checked={noticeAccepted}
            onChange={(e) => setNoticeAccepted(e.target.checked)}
            className="mt-1"
            required
          />
          <span>{t("notice")}</span>
        </label>
        {fieldErrors.notice ? (
          <p className="text-sm text-error">{fieldErrors.notice}</p>
        ) : null}
      </div>

      <aside className="space-y-5 rounded-[var(--radius-md)] bg-surface p-5 hairline lg:sticky lg:top-28 h-fit">
        <h2 className="font-display text-2xl text-espresso">{t("summaryTitle")}</h2>
        <ul className="space-y-3 text-sm">
          {lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <span>
                {lineTitles[line.id] ?? line.id} × {line.quantity}
              </span>
              <span className="tabular-nums text-muted">
                {quote?.lines.find((q) => q.id === line.id)
                  ? formatMad(
                      quote.lines.find((q) => q.id === line.id)!.lineTotalMinor,
                      locale,
                    )
                  : "—"}
              </span>
            </li>
          ))}
        </ul>
        <div className="space-y-1 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span>{t("subtotal")}</span>
            <span className="tabular-nums">
              {quote ? formatMad(quote.money.subtotalMinor, locale) : "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>
              {quote?.warnings?.includes("FREE_SHIPPING")
                ? t("freeShipping")
                : t("shipping")}
            </span>
            <span className="tabular-nums">
              {quote
                ? quote.money.shippingMinor === 0 &&
                  quote.warnings?.includes("FREE_SHIPPING")
                  ? t("freeShipping")
                  : formatMad(quote.money.shippingMinor, locale)
                : "—"}
            </span>
          </div>
          <div className="flex justify-between text-base font-semibold text-espresso">
            <span>{t("totalCod")}</span>
            <span className="tabular-nums text-brand">
              {quote ? formatMad(quote.money.totalMinor, locale) : "—"}
            </span>
          </div>
        </div>
        <p className="text-xs text-muted text-pretty">{t("pendingNote")}</p>
        {quote?.orderMode === "test" ? (
          <p className="text-xs font-medium text-terracotta">{t("testMode")}</p>
        ) : null}
        {error ? <p className="text-sm text-error">{error}</p> : null}
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          loading={submitting}
          disabled={submitting}
        >
          {t("submit")}
        </Button>
      </aside>
    </form>
  );
}
