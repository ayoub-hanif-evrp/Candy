"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";

type TrackResult = {
  publicRef: string;
  status: string;
  createdAt: string;
  totalMinor: number;
};

export function OrderTrackClient() {
  const t = useTranslations("track");
  const locale = useLocale() as AppLocale;
  const [ref, setRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackResult | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(
        `/api/orders/track?ref=${encodeURIComponent(ref.trim())}`,
      );
      const data = await res.json();
      if (!data.ok) {
        setError(t("notFound"));
      } else {
        setResult(data);
      }
    } catch {
      setError(t("error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="order-ref">
          {t("refLabel")}
        </label>
        <input
          id="order-ref"
          value={ref}
          onChange={(e) => setRef(e.target.value)}
          placeholder={t("placeholder")}
          className="min-h-12 flex-1 rounded-[var(--radius-sm)] border border-border bg-surface px-4 text-espresso shadow-[var(--shadow-soft)]"
          required
        />
        <Button type="submit" variant="primary" loading={loading}>
          {t("submit")}
        </Button>
      </form>
      {error ? <p className="text-sm text-error">{error}</p> : null}
      {result ? (
        <div className="space-y-3 rounded-[var(--radius-md)] bg-surface p-6 hairline shadow-[var(--shadow-soft)]">
          <p className="eyebrow">{result.publicRef}</p>
          <p className="font-display text-3xl text-espresso">
            {t.has(`status.${result.status}`)
              ? t(`status.${result.status}` as "status.PENDING_CONFIRMATION")
              : result.status}
          </p>
          <p className="text-sm text-muted">
            {t("total")}: {formatMad(result.totalMinor, locale)}
          </p>
          <p className="text-xs text-muted">
            {new Date(result.createdAt).toLocaleString(
              locale === "ar" ? "ar-MA" : "fr-MA",
            )}
          </p>
          <p className="text-sm text-pretty text-ink-soft">{t("privacyNote")}</p>
        </div>
      ) : null}
    </div>
  );
}
