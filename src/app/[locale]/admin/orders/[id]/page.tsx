import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import {
  transitionOrderAction,
  updateCodAction,
} from "@/app/[locale]/admin/actions";
import { canTransition } from "@/lib/commerce/order-transitions";
import type { OrderStatus } from "@prisma/client";

const NEXT_ACTIONS: Partial<Record<OrderStatus, OrderStatus[]>> = {
  PENDING_CONFIRMATION: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_FOR_DISPATCH", "CANCELLED"],
  READY_FOR_DISPATCH: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED", "DELIVERY_FAILED"],
  DELIVERY_FAILED: ["RETURN_EXPECTED", "DELIVERED"],
  RETURN_EXPECTED: ["RETURN_RECEIVED"],
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: localeParam, id } = await params;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      lines: { orderBy: { sortOrder: "asc" } },
      history: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const next = (NEXT_ACTIONS[order.status] ?? []).filter((to) =>
    canTransition(order.status, to),
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.14em] text-muted">
          {order.status}
        </p>
        <h1 className="font-display text-3xl">{order.publicRef}</h1>
        <p className="text-sm text-muted">
          {order.createdAt.toISOString()} · mode {order.orderMode}
        </p>
      </div>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2 rounded-[var(--radius-md)] bg-surface p-4 hairline">
          <h2 className="font-display text-xl">Customer</h2>
          <p>{order.customerName}</p>
          <p className="tabular-nums">{order.phoneE164}</p>
          <p>
            {locale === "ar" ? order.zoneLabelAr : order.zoneLabelFr}
          </p>
          <p className="text-sm text-pretty">{order.address}</p>
          {order.note ? <p className="text-sm text-muted">{order.note}</p> : null}
        </div>
        <div className="space-y-2 rounded-[var(--radius-md)] bg-surface p-4 hairline">
          <h2 className="font-display text-xl">COD</h2>
          <p className="text-2xl font-semibold text-brand tabular-nums">
            {formatMad(order.totalMinor, locale)}
          </p>
          <p className="text-sm">
            Subtotal {formatMad(order.subtotalMinor, locale)} · Shipping{" "}
            {formatMad(order.shippingMinor, locale)}
          </p>
          <p className="text-sm">Settlement: {order.codStatus}</p>
          <form action={updateCodAction} className="mt-3 space-y-2 text-sm">
            <input type="hidden" name="orderId" value={order.id} />
            <input type="hidden" name="locale" value={localeParam} />
            <select
              name="codStatus"
              defaultValue={order.codStatus}
              className="w-full rounded border border-border bg-canvas px-2 py-2"
            >
              <option value="NOT_COLLECTED">Not collected</option>
              <option value="REPORTED_COLLECTED">Reported collected</option>
              <option value="REMITTED">Remitted</option>
              <option value="DISCREPANCY">Discrepancy</option>
            </select>
            <input
              name="collectedMinor"
              type="number"
              placeholder="Collected centimes"
              defaultValue={order.codCollectedMinor ?? ""}
              className="w-full rounded border border-border bg-canvas px-2 py-2"
            />
            <input
              name="codNote"
              placeholder="Note"
              defaultValue={order.codNote ?? ""}
              className="w-full rounded border border-border bg-canvas px-2 py-2"
            />
            <button
              type="submit"
              className="rounded bg-brand px-3 py-2 text-surface"
            >
              Update COD
            </button>
          </form>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl">Lines & packing checklist</h2>
        <ul className="space-y-3">
          {order.lines.map((line) => {
            const components = JSON.parse(line.componentsJson) as {
              componentIds: string[];
              giftIds: string[];
            };
            return (
              <li
                key={line.id}
                className="rounded-[var(--radius-md)] bg-surface p-4 hairline"
              >
                <div className="flex justify-between gap-3">
                  <span className="font-medium">
                    {locale === "ar" ? line.titleAr : line.titleFr} ×{" "}
                    {line.quantity}
                  </span>
                  <span className="tabular-nums">
                    {formatMad(line.lineTotalMinor, locale)}
                  </span>
                </div>
                <ul className="mt-2 list-disc ps-5 text-sm text-muted">
                  {components.componentIds.map((cid) => (
                    <li key={cid}>
                      {cid} × {line.quantity}
                    </li>
                  ))}
                  {components.giftIds.map((gid) => (
                    <li key={gid}>
                      {gid} × {line.quantity} (gift)
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>

      {next.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl">Actions</h2>
          <div className="flex flex-wrap gap-3">
            {next.map((toStatus) => (
              <form key={toStatus} action={transitionOrderAction}>
                <input type="hidden" name="orderId" value={order.id} />
                <input type="hidden" name="toStatus" value={toStatus} />
                <input type="hidden" name="locale" value={localeParam} />
                {(toStatus === "CANCELLED" ||
                  toStatus === "RETURN_RECEIVED") && (
                  <input
                    name="reason"
                    required
                    placeholder={
                      toStatus === "RETURN_RECEIVED"
                        ? "reason + restock:yes|no"
                        : "reason"
                    }
                    className="me-2 rounded border border-border px-2 py-1 text-sm"
                  />
                )}
                <button
                  type="submit"
                  className="rounded-[var(--radius-sm)] bg-brand px-4 py-2 text-sm text-surface"
                >
                  → {toStatus}
                </button>
              </form>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-2">
        <h2 className="font-display text-xl">History</h2>
        <ul className="text-sm text-muted">
          {order.history.map((entry) => (
            <li key={entry.id}>
              {entry.createdAt.toISOString()} · {entry.fromStatus ?? "—"} →{" "}
              {entry.toStatus}
              {entry.reason ? ` (${entry.reason})` : ""}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
