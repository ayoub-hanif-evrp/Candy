import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { auth } from "@/auth";
import { getOrderMode } from "@/lib/commerce/order-mode";
import { formatAdminDate } from "@/lib/admin/time";

export default async function AdminDeliveriesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const session = await auth();
  const mode = getOrderMode();
  const orders = await prisma.order.findMany({
    where: {
      source: "admin",
      orderMode: mode === "live" ? "live" : "test",
      ...(query.status ? { status: query.status as "DISPATCHED" } : {}),
    },
    orderBy: { updatedAt: "desc" },
  });

  const delivered = orders.filter((order) => order.status === "DELIVERED");
  const collected = delivered.reduce((sum, order) => sum + (order.codCollectedMinor ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl">{t("deliveries")}</h1>
        <Link
          href="/admin/livraisons/nouvelle"
          className="inline-flex min-h-11 items-center rounded-[0.75rem] bg-brand px-4 text-sm text-surface no-underline"
        >
          {t("newDelivery")}
        </Link>
      </div>
      {session?.user.role === "owner" ? (
        <div className="rounded-[0.75rem] bg-surface p-4 hairline">
          <p className="text-sm text-muted">{t("collected")}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{formatMad(collected, locale)}</p>
        </div>
      ) : null}
      <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/admin/orders/${order.id}`}
              className="grid gap-1 px-4 py-3 text-sm no-underline hover:bg-ivory md:grid-cols-[1fr_1fr_auto_auto]"
            >
              <span>{order.publicRef}</span>
              <span>{order.customerName}</span>
              <span>{t(`orderStatus.${order.status}`)}</span>
              <span className="tabular-nums">
                {order.deliveredAt ? formatAdminDate(order.deliveredAt, locale) : "—"}
              </span>
            </Link>
          </li>
        ))}
        {orders.length === 0 ? (
          <li className="px-4 py-6 text-sm text-muted">{t("emptyDeliveries")}</li>
        ) : null}
      </ul>
      <p className="text-sm">
        <Link href="/admin/settings" className="text-muted no-underline hover:text-brand">
          {t("settings")}
        </Link>
      </p>
    </div>
  );
}
