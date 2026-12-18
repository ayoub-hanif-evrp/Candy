import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { getOrderMode } from "@/lib/commerce/order-mode";

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");

  const [
    pending,
    confirmed,
    preparing,
    ready,
    dispatched,
    delivered,
    recent,
  ] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING_CONFIRMATION" } }),
    prisma.order.count({ where: { status: "CONFIRMED" } }),
    prisma.order.count({ where: { status: "PREPARING" } }),
    prisma.order.count({ where: { status: "READY_FOR_DISPATCH" } }),
    prisma.order.count({ where: { status: "DISPATCHED" } }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        publicRef: true,
        status: true,
        totalMinor: true,
        createdAt: true,
        customerName: true,
      },
    }),
  ]);

  const cards = [
    { label: t("pending"), value: pending },
    { label: "Confirmed", value: confirmed },
    { label: "Preparing", value: preparing },
    { label: "Ready", value: ready },
    { label: "Dispatched", value: dispatched },
    { label: "Delivered", value: delivered },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl">{t("dashboard")}</h1>
        <p className="text-sm text-muted">
          Order mode: <strong>{getOrderMode()}</strong>
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-[var(--radius-md)] bg-surface p-4 hairline"
          >
            <p className="text-xs uppercase tracking-[0.12em] text-muted">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {card.value}
            </p>
          </div>
        ))}
      </div>
      <section className="space-y-3">
        <h2 className="font-display text-2xl">{t("orders")}</h2>
        <ul className="divide-y divide-border rounded-[var(--radius-md)] bg-surface hairline">
          {recent.map((order) => (
            <li key={order.id}>
              <Link
                href={`/admin/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm no-underline hover:bg-blush/30"
              >
                <span className="font-medium">{order.publicRef}</span>
                <span className="text-muted">{order.status}</span>
                <span>{order.customerName}</span>
              </Link>
            </li>
          ))}
          {recent.length === 0 ? (
            <li className="px-4 py-6 text-sm text-muted">No orders yet.</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
