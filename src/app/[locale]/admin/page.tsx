import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { loadDashboard } from "@/lib/admin/dashboard";
import {
  CollectionsChart,
  DeliveryDonut,
  SoldBars,
} from "@/components/admin/DashboardCharts";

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
  const days = period === "90" ? 90 : period === "30" ? 30 : 7;
  const data = await loadDashboard(days, locale);

  const visitMetrics = [
    {
      label: t("visitorsToday"),
      value: String(data.visitorsToday),
      hint: t("visitorsTodayHint"),
    },
    {
      label: t("visitorsPeriod"),
      value: String(data.visitorsPeriod),
      hint: t("visitorsPeriodHint"),
    },
  ];

  const metrics = [
    { href: "/admin/orders", label: t("orders"), value: String(data.orderCount), hint: t("ordersHint") },
    {
      href: "/admin/livraisons?status=DISPATCHED",
      label: t("inDelivery"),
      value: String(data.inDelivery),
      hint: t("inDeliveryHint"),
    },
    {
      href: "/admin/orders?status=DELIVERED",
      label: t("delivered"),
      value: String(data.deliveredCount),
      hint: t("deliveredHint"),
    },
    {
      href: "/admin/livraisons",
      label: t("collectedDh"),
      value: formatMad(data.collectedMinor, locale),
      hint: t("collectedHint"),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl">{t("dashboard")}</h1>
        <div className="flex flex-wrap items-center gap-2">
          {(["7", "30", "90"] as const).map((value) => (
            <Link
              key={value}
              href={`/admin?period=${value}`}
              className={`inline-flex min-h-11 items-center rounded-[0.75rem] px-3 text-sm no-underline ${
                String(days) === value ? "bg-brand text-surface" : "bg-surface hairline"
              }`}
            >
              {t(value === "7" ? "days7" : value === "30" ? "days30" : "days90")}
            </Link>
          ))}
          <Link
            href="/admin/orders/nouvelle"
            className="inline-flex min-h-11 items-center rounded-[0.75rem] bg-brand px-4 text-sm text-surface no-underline"
          >
            {t("newOrder")}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {visitMetrics.map((metric) => (
          <article
            key={metric.label}
            title={metric.hint}
            className="rounded-[0.75rem] bg-surface p-4 hairline"
          >
            <p className="text-sm text-muted">{metric.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-espresso xl:text-3xl">
              {metric.value}
            </p>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Link
            key={metric.label}
            href={metric.href}
            title={metric.hint}
            className="rounded-[0.75rem] bg-surface p-4 no-underline hairline"
          >
            <p className="text-sm text-muted">{metric.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-espresso xl:text-3xl">
              {metric.value}
            </p>
          </Link>
        ))}
      </div>

      <section className="rounded-[0.75rem] bg-surface p-4 hairline">
        <h2 className="mb-3 text-lg font-medium">{t("visitorsByDay")}</h2>
        <CollectionsChart
          points={data.visitSeries}
          emptyLabel={t("emptyChart")}
          summary={t("visitorsHint")}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
        <section className="rounded-[0.75rem] bg-surface p-4 hairline">
          <h2 className="mb-3 text-lg font-medium">{t("collectionsByDay")}</h2>
          <CollectionsChart
            points={data.series}
            emptyLabel={t("emptyChart")}
            summary={t("collectionsHint")}
          />
          {data.orderCount === 0 ? (
            <Link
              href="/admin/orders/nouvelle"
              className="mt-3 inline-flex min-h-11 items-center text-sm text-brand no-underline"
            >
              {t("newOrder")}
            </Link>
          ) : null}
        </section>
        <section className="rounded-[0.75rem] bg-surface p-4 hairline">
          <h2 className="mb-3 text-lg font-medium">{t("deliveryState")}</h2>
          <DeliveryDonut
            emptyLabel={t("emptyChart")}
            slices={[
              { key: "preparing", label: t("toPrepare"), value: data.statusCounts.preparing, color: "var(--color-antique-gold)" },
              { key: "shipping", label: t("inDelivery"), value: data.statusCounts.shipping, color: "var(--color-brand)" },
              { key: "delivered", label: t("delivered"), value: data.statusCounts.delivered, color: "var(--color-sage)" },
              { key: "failed", label: t("failedDelivery"), value: data.statusCounts.failed, color: "var(--color-terracotta)" },
            ]}
          />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">{t("latestOrders")}</h2>
            <Link href="/admin/orders" className="text-sm text-brand no-underline">
              {t("seeAll")}
            </Link>
          </div>
          <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
            {data.recent.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="grid gap-1 px-4 py-3 text-sm no-underline hover:bg-ivory md:grid-cols-[1fr_1fr_auto]"
                >
                  <span className="font-medium">{order.publicRef}</span>
                  <span>{order.customerName}</span>
                  <span className="tabular-nums">{formatMad(order.totalMinor, locale)}</span>
                </Link>
              </li>
            ))}
            {data.recent.length === 0 ? (
              <li className="px-4 py-6 text-sm text-muted">{t("emptyOrders")}</li>
            ) : null}
          </ul>
        </section>
        <section className="rounded-[0.75rem] bg-surface p-4 hairline">
          <h2 className="mb-3 text-lg font-medium">{t("soldItems")}</h2>
          <SoldBars rows={data.sold} emptyLabel={t("emptySold")} />
        </section>
      </div>
    </div>
  );
}
