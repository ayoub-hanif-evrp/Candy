import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import type { OrderStatus } from "@prisma/client";

export default async function AdminOrdersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { locale: localeParam } = await params;
  const { status, q } = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");

  const where = {
    ...(status ? { status: status as OrderStatus } : {}),
    ...(q
      ? {
          OR: [
            { publicRef: { contains: q } },
            { phoneE164: { contains: q.replace(/\s/g, "") } },
          ],
        }
      : {}),
  };

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("orders")}</h1>
      <form className="flex flex-wrap gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Ref / phone"
          className="rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2 text-sm"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          className="rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2 text-sm"
        >
          <option value="">All</option>
          <option value="PENDING_CONFIRMATION">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PREPARING">Preparing</option>
          <option value="READY_FOR_DISPATCH">Ready</option>
          <option value="DISPATCHED">Dispatched</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <button
          type="submit"
          className="rounded-[var(--radius-sm)] bg-brand px-4 py-2 text-sm text-surface"
        >
          Filter
        </button>
      </form>
      <ul className="divide-y divide-border rounded-[var(--radius-md)] bg-surface hairline">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/admin/orders/${order.id}`}
              className="grid gap-1 px-4 py-3 text-sm no-underline hover:bg-blush/30 md:grid-cols-[1.2fr_1fr_1fr_auto]"
            >
              <span className="font-medium text-espresso">{order.publicRef}</span>
              <span className="text-muted">{order.status}</span>
              <span>{order.customerName}</span>
              <span className="tabular-nums text-brand">
                {formatMad(order.totalMinor, locale)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
