import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import type { OrderStatus } from "@prisma/client";
import { formatAdminDate } from "@/lib/admin/time";

const PAGE_SIZE = 25;

export default async function AdminOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    status?: string;
    q?: string;
    city?: string;
    page?: string;
  }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const page = Math.max(1, Number(query.page ?? 1));

  const where = {
    ...(query.status ? { status: query.status as OrderStatus } : {}),
    ...(query.city ? { zoneKey: query.city } : {}),
    ...(query.q
      ? {
          OR: [
            { publicRef: { contains: query.q } },
            { phoneE164: { contains: query.q.replace(/\s/g, "") } },
            { customerName: { contains: query.q } },
          ],
        }
      : {}),
  };

  const [total, orders, zones] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.deliveryZone.findMany({ orderBy: { key: "asc" } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("orders")}</h1>
      <form className="flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={query.q}
          placeholder={t("searchPlaceholder")}
          className="min-h-11 rounded-[0.5rem] border border-border bg-surface px-3 text-sm"
        />
        <select
          name="status"
          defaultValue={query.status ?? ""}
          className="min-h-11 rounded-[0.5rem] border border-border bg-surface px-3 text-sm"
        >
          <option value="">{t("all")}</option>
          {(
            [
              "PENDING_CONFIRMATION",
              "CONFIRMED",
              "PREPARING",
              "READY_FOR_DISPATCH",
              "DISPATCHED",
              "DELIVERED",
              "CANCELLED",
            ] as const
          ).map((status) => (
            <option key={status} value={status}>
              {t(`orderStatus.${status}`)}
            </option>
          ))}
        </select>
        <select
          name="city"
          defaultValue={query.city ?? ""}
          className="min-h-11 rounded-[0.5rem] border border-border bg-surface px-3 text-sm"
        >
          <option value="">{t("city")}</option>
          {zones.map((zone) => (
            <option key={zone.key} value={zone.key}>
              {locale === "ar" ? zone.labelAr : zone.labelFr}
            </option>
          ))}
        </select>
        <button className="min-h-11 rounded-[0.5rem] bg-brand px-4 text-sm text-surface">
          {t("filter")}
        </button>
      </form>
      <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/admin/orders/${order.id}`}
              className="grid gap-1 px-4 py-3 text-sm no-underline hover:bg-ivory md:grid-cols-[1.1fr_1fr_1fr_auto]"
            >
              <span className="font-medium">{order.publicRef}</span>
              <span>{t(`orderStatus.${order.status}`)}</span>
              <span className="text-muted">{formatAdminDate(order.createdAt, locale)}</span>
              <span className="tabular-nums">{formatMad(order.totalMinor, locale)}</span>
            </Link>
          </li>
        ))}
        {orders.length === 0 ? (
          <li className="px-4 py-6 text-sm text-muted">{t("emptyOrders")}</li>
        ) : null}
      </ul>
      <div className="flex gap-3 text-sm">
        {page > 1 ? (
          <Link
            href={`/admin/orders?page=${page - 1}${query.status ? `&status=${query.status}` : ""}${query.q ? `&q=${query.q}` : ""}`}
          >
            {t("prevPage")}
          </Link>
        ) : null}
        <span>
          {t("page")} {page}/{pages}
        </span>
        {page < pages ? (
          <Link
            href={`/admin/orders?page=${page + 1}${query.status ? `&status=${query.status}` : ""}${query.q ? `&q=${query.q}` : ""}`}
          >
            {t("nextPage")}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
