import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import type { OrderStatus } from "@prisma/client";
import { formatAdminDate } from "@/lib/admin/time";
import { getOrderMode } from "@/lib/commerce/order-mode";
import { RowMenu } from "@/components/admin/CatalogListTools";

const PAGE_SIZE = 25;

export default async function AdminOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const page = Math.max(1, Number(query.page ?? 1));
  const mode = getOrderMode();

  const where = {
    source: "admin",
    orderMode: mode === "live" ? "live" : "test",
    ...(query.status ? { status: query.status as OrderStatus } : {}),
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

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl">{t("orders")}</h1>
        <Link
          href="/admin/orders/nouvelle"
          className="inline-flex min-h-11 items-center rounded-[0.75rem] bg-brand px-4 text-sm text-surface no-underline"
        >
          {t("newOrder")}
        </Link>
      </div>
      <form className="flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={query.q}
          placeholder={t("searchOrders")}
          className="min-h-11 flex-1 rounded-[0.75rem] border border-border bg-surface px-3 text-sm"
        />
        <button className="min-h-11 rounded-[0.75rem] bg-surface px-4 text-sm hairline">{t("searchSubmit")}</button>
      </form>
      <ul className="space-y-2 md:hidden">
        {orders.map((order) => (
          <li key={order.id} className="flex items-start gap-3 rounded-[0.75rem] bg-surface px-3 py-3 hairline">
            <Link href={`/admin/orders/${order.id}`} className="min-w-0 flex-1 no-underline">
              <span className="block font-medium text-espresso">{order.publicRef}</span>
              <span className="block text-sm text-muted">{order.customerName}</span>
              <span className="mt-1 block text-sm">
                {formatMad(order.totalMinor, locale)} · {t(`orderStatus.${order.status}`)}
              </span>
              <span className="mt-1 block text-xs text-muted">
                {formatAdminDate(order.businessDate ?? order.createdAt, locale)}
              </span>
            </Link>
            <RowMenu label={t("action")}>
              <Link href={`/admin/orders/${order.id}`} className="flex min-h-11 items-center px-3 no-underline">
                {t("open")}
              </Link>
              <Link
                href={`/admin/livraisons/nouvelle?orderId=${order.id}`}
                className="flex min-h-11 items-center px-3 no-underline"
              >
                {t("recordDelivery")}
              </Link>
            </RowMenu>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-hidden rounded-[0.75rem] bg-surface hairline md:block">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-border text-muted">
            <tr>
              <th className="px-3 py-3 font-medium">{t("date")}</th>
              <th className="px-3 py-3 font-medium">{t("reference")}</th>
              <th className="px-3 py-3 font-medium">{t("customer")}</th>
              <th className="px-3 py-3 text-end font-medium">{t("price")}</th>
              <th className="px-3 py-3 font-medium">{t("status")}</th>
              <th className="px-3 py-3"><span className="sr-only">{t("action")}</span></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-border last:border-0">
                <td className="whitespace-nowrap px-3 py-3 text-muted">
                  {formatAdminDate(order.businessDate ?? order.createdAt, locale)}
                </td>
                <td className="px-3 py-3">
                  <Link href={`/admin/orders/${order.id}`} className="text-espresso no-underline hover:text-brand">
                    {order.publicRef}
                  </Link>
                </td>
                <td className="px-3 py-3">{order.customerName}</td>
                <td className="whitespace-nowrap px-3 py-3 text-end tabular-nums">{formatMad(order.totalMinor, locale)}</td>
                <td className="px-3 py-3">{t(`orderStatus.${order.status}`)}</td>
                <td className="px-3 py-3">
                  <RowMenu label={t("action")}>
                    <Link href={`/admin/orders/${order.id}`} className="flex min-h-11 items-center px-3 no-underline">
                      {t("open")}
                    </Link>
                    <Link
                      href={`/admin/livraisons/nouvelle?orderId=${order.id}`}
                      className="flex min-h-11 items-center px-3 no-underline"
                    >
                      {t("recordDelivery")}
                    </Link>
                  </RowMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {orders.length === 0 ? <p className="px-4 py-6 text-sm text-muted">{t("emptyOrders")}</p> : null}
      {pages > 1 ? (
        <p className="text-sm text-muted">
          {t("page")} {page}/{pages}
        </p>
      ) : null}
    </div>
  );
}
