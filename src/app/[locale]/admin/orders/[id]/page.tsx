import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import {
  transitionOrderAction,
  updateCodAction,
  updateCourierAction,
} from "@/app/[locale]/admin/actions";
import { canTransition } from "@/lib/commerce/order-transitions";
import type { OrderStatus } from "@prisma/client";
import { Link } from "@/i18n/navigation";
import { formatAdminDate } from "@/lib/admin/time";
import { auth } from "@/auth";
import { whatsappHref } from "@/config/site";
import { loadPackComponentSummaries } from "@/lib/catalog/admin-queries";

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
  const t = await getTranslations("admin");
  const session = await auth();

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      lines: { orderBy: { sortOrder: "asc" } },
      history: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const packingIds = order.lines.flatMap((line) => {
    const components = JSON.parse(line.componentsJson) as {
      componentIds: string[];
      giftIds: string[];
    };
    return [...components.componentIds, ...components.giftIds];
  });
  const packingNames = await loadPackComponentSummaries(locale, packingIds);

  const next = (NEXT_ACTIONS[order.status] ?? []).filter((to) =>
    canTransition(order.status, to),
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-muted">{t(`orderStatus.${order.status}`)}</p>
        <h1 className="font-display text-3xl">{order.publicRef}</h1>
        <p className="text-sm text-muted">
          {formatAdminDate(order.createdAt, locale)} · {order.orderMode}
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href={`/admin/orders/${order.id}/print`}>{t("printSlip")}</Link>
          <a href={`tel:${order.phoneE164}`}>{t("contactCustomer")}</a>
          <a
            href={whatsappHref(`${order.publicRef}`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        </div>
      </div>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2 rounded-[0.75rem] bg-surface p-4 hairline">
          <h2 className="text-lg font-medium">{t("customer")}</h2>
          <p>{order.customerName}</p>
          <p className="tabular-nums">{order.phoneE164}</p>
          <p>{locale === "ar" ? order.zoneLabelAr : order.zoneLabelFr}</p>
          <p className="text-sm text-pretty">{order.address}</p>
          {order.note ? <p className="text-sm text-muted">{order.note}</p> : null}
          <form action={updateCourierAction} className="mt-3 flex gap-2">
            <input type="hidden" name="orderId" value={order.id} />
            <input type="hidden" name="locale" value={localeParam} />
            <input
              name="courierRef"
              defaultValue={order.courierRef ?? ""}
              placeholder={t("courierRef")}
              className="flex-1 rounded border border-border px-2 py-2 text-sm"
            />
            <button className="rounded bg-brand px-3 py-2 text-sm text-surface">{t("save")}</button>
          </form>
        </div>
        <div className="space-y-2 rounded-[0.75rem] bg-surface p-4 hairline">
          <h2 className="text-lg font-medium">{t("codStatus")}</h2>
          <p className="text-2xl font-semibold tabular-nums text-brand">
            {formatMad(order.totalMinor, locale)}
          </p>
          <p className="text-sm">{t(`codStatuses.${order.codStatus}`)}</p>
          {session?.user.role === "owner" ? (
            <form action={updateCodAction} className="mt-3 space-y-2 text-sm">
              <input type="hidden" name="orderId" value={order.id} />
              <input type="hidden" name="locale" value={localeParam} />
              <select
                name="codStatus"
                defaultValue={order.codStatus}
                className="w-full rounded border border-border bg-ivory px-2 py-2"
              >
                <option value="NOT_COLLECTED">{t("codStatuses.NOT_COLLECTED")}</option>
                <option value="REPORTED_COLLECTED">{t("codStatuses.REPORTED_COLLECTED")}</option>
                <option value="REMITTED">{t("codStatuses.REMITTED")}</option>
                <option value="DISCREPANCY">{t("codStatuses.DISCREPANCY")}</option>
              </select>
              <input
                name="collectedDh"
                placeholder={t("collected")}
                defaultValue={
                  order.codCollectedMinor != null ? String(order.codCollectedMinor / 100) : ""
                }
                className="w-full rounded border border-border bg-ivory px-2 py-2"
              />
              <input
                name="remittedDh"
                placeholder={t("remitted")}
                defaultValue={
                  order.codRemittedMinor != null ? String(order.codRemittedMinor / 100) : ""
                }
                className="w-full rounded border border-border bg-ivory px-2 py-2"
              />
              <input
                name="feeDh"
                placeholder={t("fees")}
                defaultValue={order.codFeeMinor != null ? String(order.codFeeMinor / 100) : ""}
                className="w-full rounded border border-border bg-ivory px-2 py-2"
              />
              <input
                name="codNote"
                placeholder={t("note")}
                defaultValue={order.codNote ?? ""}
                className="w-full rounded border border-border bg-ivory px-2 py-2"
              />
              <button className="rounded bg-brand px-3 py-2 text-surface">{t("save")}</button>
            </form>
          ) : (
            <p className="text-sm text-muted">{t("ownerOnly")}</p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">{t("packing")}</h2>
        <ul className="space-y-3">
          {order.lines.map((line) => {
            const components = JSON.parse(line.componentsJson) as {
              componentIds: string[];
              giftIds: string[];
              componentQuantities?: Record<string, number>;
              giftQuantities?: Record<string, number>;
            };
            return (
              <li key={line.id} className="rounded-[0.75rem] bg-surface p-4 hairline">
                <div className="flex justify-between gap-3">
                  <span className="font-medium">
                    {locale === "ar" ? line.titleAr : line.titleFr} × {line.quantity}
                  </span>
                  <span className="tabular-nums">{formatMad(line.lineTotalMinor, locale)}</span>
                </div>
                <ul className="mt-2 list-disc ps-5 text-sm text-muted">
                  {components.componentIds.map((cid) => (
                    <li key={cid}>
                      {packingNames.get(cid)?.name ?? cid} × {(components.componentQuantities?.[cid] ?? 1) * line.quantity}
                    </li>
                  ))}
                  {components.giftIds.map((gid) => (
                    <li key={gid}>
                      {packingNames.get(gid)?.name ?? gid} × {(components.giftQuantities?.[gid] ?? 1) * line.quantity} ({t("gift")})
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
          <h2 className="text-lg font-medium">{t("action")}</h2>
          <div className="flex flex-wrap gap-3">
            {next.map((toStatus) => (
              <form key={toStatus} action={transitionOrderAction} className="space-y-2">
                <input type="hidden" name="orderId" value={order.id} />
                <input type="hidden" name="toStatus" value={toStatus} />
                <input type="hidden" name="locale" value={localeParam} />
                {toStatus === "CANCELLED" || toStatus === "RETURN_RECEIVED" ? (
                  <input
                    name="reason"
                    required
                    placeholder={t("reason")}
                    className="rounded border border-border px-2 py-1 text-sm"
                  />
                ) : null}
                <button className="rounded-[0.5rem] bg-brand px-4 py-2 text-sm text-surface">
                  {t(`nextAction.${toStatus}`)}
                </button>
              </form>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-2">
        <h2 className="text-lg font-medium">{t("history")}</h2>
        <ul className="text-sm text-muted">
          {order.history.map((entry) => (
            <li key={entry.id}>
              {formatAdminDate(entry.createdAt, locale)} ·{" "}
              {entry.fromStatus ? t(`orderStatus.${entry.fromStatus}`) : "—"} →{" "}
              {t(`orderStatus.${entry.toStatus}`)}
              {entry.reason ? ` (${entry.reason})` : ""}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
