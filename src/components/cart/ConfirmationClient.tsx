"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { buttonClassName } from "@/components/ui/Button";

type Receipt = {
  publicRef: string;
  status: string;
  totalMinor: number;
  currency: string;
  lines: {
    titleFr: string;
    titleAr: string;
    quantity: number;
    lineTotalMinor: number;
  }[];
  orderMode: string;
};

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; receipt: Receipt };

export function ConfirmationClient({ publicRef }: { publicRef?: string }) {
  const t = useTranslations("checkout");
  const locale = useLocale() as AppLocale;
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      let token: string | null = null;
      try {
        token = sessionStorage.getItem("candy.receipt.token");
      } catch {
        token = null;
      }
      if (!token) {
        if (!cancelled) {
          setState({ status: "error", message: t("receiptMissing") });
        }
        return;
      }
      try {
        const res = await fetch(
          `/api/orders/receipt?token=${encodeURIComponent(token)}`,
        );
        const data = await res.json();
        if (cancelled) return;
        if (!data.ok || (publicRef && data.publicRef !== publicRef)) {
          setState({ status: "error", message: t("receiptMissing") });
          return;
        }
        setState({ status: "ok", receipt: data });
      } catch {
        if (!cancelled) {
          setState({ status: "error", message: t("receiptMissing") });
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [publicRef, t]);

  if (state.status === "error") {
    return (
      <div className="space-y-4">
        <p className="text-muted">{state.message}</p>
        <Link
          href="/boutique"
          className={buttonClassName("primary", "no-underline")}
        >
          {t("backShop")}
        </Link>
      </div>
    );
  }

  if (state.status === "loading") {
    return <p className="text-muted">{t("loading")}</p>;
  }

  const receipt = state.receipt;

  return (
    <div className="space-y-6">
      <p className="text-sm uppercase tracking-[0.14em] text-muted">
        {t("requestReceived")}
      </p>
      <p className="font-display text-3xl text-espresso">
        {t("refLabel")} {receipt.publicRef}
      </p>
      <p className="text-muted text-pretty">{t("pendingExplain")}</p>
      <ul className="space-y-2 text-sm">
        {receipt.lines.map((line, index) => (
          <li
            key={`${line.titleFr}-${index}`}
            className="flex justify-between gap-4"
          >
            <span>
              {locale === "ar" ? line.titleAr : line.titleFr} × {line.quantity}
            </span>
            <span className="tabular-nums">
              {formatMad(line.lineTotalMinor, locale)}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-lg font-semibold text-brand tabular-nums">
        {t("totalCod")}: {formatMad(receipt.totalMinor, locale)}
      </p>
      {receipt.orderMode === "test" ? (
        <p className="text-sm text-terracotta">{t("testMode")}</p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Link href="/" className={buttonClassName("secondary", "no-underline")}>
          {t("backHome")}
        </Link>
        <Link
          href="/suivi"
          className={buttonClassName("primary", "no-underline")}
        >
          {t("trackCta")}
        </Link>
      </div>
    </div>
  );
}
