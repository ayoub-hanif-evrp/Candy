import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { getOrderMode } from "@/lib/commerce/order-mode";
import { availableOf } from "@/lib/commerce/inventory";
import { listActiveStockUnits, stockUnitLabels } from "@/lib/catalog/admin-queries";
import { daysAgoCasablanca, formatAdminDate } from "@/lib/admin/time";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { createPackAction, createProductAction } from "@/app/[locale]/admin/catalog-actions";

export default async function AdminDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ period?: string }>;
}) {
  const { locale: localeParam } = await params;
  const { period } = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const days = period === "30" ? 30 : 7;
  const since = daysAgoCasablanca(days);

  const [
    toConfirm,
    toPrepare,
    stockUnits,
    deliveredUnpaid,
    deliveredWindow,
    queue,
    audit,
  ] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING_CONFIRMATION" } }),
    prisma.order.count({
      where: { status: { in: ["CONFIRMED", "PREPARING", "READY_FOR_DISPATCH"] } },
    }),
    listActiveStockUnits(),
    prisma.order.findMany({
      where: {
        status: "DELIVERED",
        codStatus: { in: ["NOT_COLLECTED", "REPORTED_COLLECTED", "DISCREPANCY"] },
      },
    }),
    prisma.order.findMany({
      where: { status: "DELIVERED", updatedAt: { gte: since } },
      select: { totalMinor: true },
    }),
    prisma.order.findMany({
      where: { status: { in: ["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING"] } },
      orderBy: { createdAt: "asc" },
      take: 8,
    }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const labels = await stockUnitLabels(locale);
  const lowStock = stockUnits.filter(
    (unit) => availableOf(unit.onHand, unit.reserved) <= unit.lowStock,
  );
  const deliveredValue = deliveredWindow.reduce((sum, row) => sum + row.totalMinor, 0);
  const mode = getOrderMode();

  const metrics = [
    {
      href: "/admin/orders?status=PENDING_CONFIRMATION",
      label: t("toConfirm"),
      hint: t("toConfirmHint"),
      value: toConfirm,
    },
    {
      href: "/admin/orders?status=CONFIRMED",
      label: t("toPrepare"),
      hint: t("toPrepareHint"),
      value: toPrepare,
    },
    {
      href: "/admin/stock?low=1",
      label: t("lowStock"),
      hint: t("lowStockHint"),
      value: lowStock.length,
    },
    {
      href: "/admin/livraisons",
      label: t("codDue"),
      hint: t("codDueHint"),
      value: deliveredUnpaid.length,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">{t("dashboard")}</h1>
          <p className="mt-1 text-sm text-muted">
            {t("modeLabel")}:{" "}
            {mode === "live" ? t("modeLive") : mode === "test" ? t("modeTest") : t("modeDisabled")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin?period=7"
            className={`inline-flex min-h-11 items-center rounded-[0.5rem] px-3 text-sm no-underline ${days === 7 ? "bg-brand text-surface" : "bg-surface hairline"}`}
          >
            {t("days7")}
          </Link>
          <Link
            href="/admin?period=30"
            className={`inline-flex min-h-11 items-center rounded-[0.5rem] px-3 text-sm no-underline ${days === 30 ? "bg-brand text-surface" : "bg-surface hairline"}`}
          >
            {t("days30")}
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Link
            key={metric.label}
            href={metric.href}
            className="rounded-[0.75rem] bg-surface p-4 no-underline hairline"
          >
            <p className="text-sm text-muted">{metric.label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-espresso">
              {metric.value}
            </p>
            <p className="mt-2 text-xs text-muted text-pretty">{metric.hint}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
        <section className="space-y-3">
          <h2 className="text-lg font-medium">{t("ordersToHandle")}</h2>
          <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
            {queue.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="grid gap-1 px-4 py-3 text-sm no-underline hover:bg-ivory md:grid-cols-[1.1fr_1fr_auto_auto]"
                >
                  <span className="font-medium">{order.publicRef}</span>
                  <span className="text-muted">
                    {locale === "ar" ? order.zoneLabelAr : order.zoneLabelFr}
                  </span>
                  <span className="tabular-nums">{formatMad(order.totalMinor, locale)}</span>
                  <span>{t(`orderStatus.${order.status}`)}</span>
                </Link>
              </li>
            ))}
            {queue.length === 0 ? (
              <li className="px-4 py-6 text-sm text-muted">{t("emptyOrders")}</li>
            ) : null}
          </ul>
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-medium">{t("quickActions")}</h2>
          <div className="space-y-2 rounded-[0.75rem] bg-surface p-4 hairline">
            <form action={createProductAction}>
              <input type="hidden" name="locale" value={locale} />
              <button className="min-h-11 w-full rounded-[0.5rem] bg-brand text-sm text-surface">
                {t("addProduct")}
              </button>
            </form>
            <Link
              href="/admin/stock"
              className="flex min-h-11 items-center justify-center rounded-[0.5rem] text-sm no-underline hairline"
            >
              {t("stockEntry")}
            </Link>
            <form action={createPackAction}>
              <input type="hidden" name="locale" value={locale} />
              <button className="min-h-11 w-full rounded-[0.5rem] text-sm hairline">
                {t("createPack")}
              </button>
            </form>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-lg font-medium">{t("deliveriesWindow")}</h2>
          <div className="rounded-[0.75rem] bg-surface p-4 hairline">
            <p className="text-sm text-muted">{t("deliveredValue")}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {formatMad(deliveredValue, locale)}
            </p>
            <p className="mt-2 text-sm text-muted">{t("deliveredValueHint")}</p>
            <p className="mt-3 text-sm">{t("chartSummary", { count: deliveredWindow.length })}</p>
          </div>
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-medium">{t("stockAlerts")}</h2>
          <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
            {lowStock.slice(0, 6).map((unit) => (
              <li key={unit.id} className="flex justify-between px-4 py-3 text-sm">
                <span>{labels.get(unit.id) ?? unit.id}</span>
                <span className="tabular-nums">
                  {availableOf(unit.onHand, unit.reserved)}
                </span>
              </li>
            ))}
            {lowStock.length === 0 ? (
              <li className="px-4 py-6 text-sm text-muted">{t("emptyStockAlerts")}</li>
            ) : null}
          </ul>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">{t("recentChanges")}</h2>
        <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
          {audit.map((entry) => (
            <li key={entry.id} className="px-4 py-3 text-sm">
              <p>
                {t.has(`audit.${entry.action.replaceAll(".", "_")}`)
                  ? t(`audit.${entry.action.replaceAll(".", "_")}`)
                  : entry.summary}
              </p>
              <p className="text-xs text-muted">{formatAdminDate(entry.createdAt, locale)}</p>
            </li>
          ))}
          {audit.length === 0 ? (
            <li className="px-4 py-6 text-sm text-muted">{t("emptyChanges")}</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
