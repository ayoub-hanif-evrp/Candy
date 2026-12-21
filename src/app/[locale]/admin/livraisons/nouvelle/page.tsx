import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import type { AppLocale } from "@/i18n/routing";
import { getOrderMode } from "@/lib/commerce/order-mode";
import { recordDeliveryAction } from "@/app/[locale]/admin/actions";
import { casablancaParts } from "@/lib/admin/time";
import { formatDhInput } from "@/lib/money-parse";

export default async function NewDeliveryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const mode = getOrderMode();
  const orders = await prisma.order.findMany({
    where: {
      source: "admin",
      orderMode: mode === "live" ? "live" : "test",
      status: { notIn: ["CANCELLED", "RETURN_RECEIVED"] },
    },
    orderBy: { createdAt: "desc" },
  });
  const selected = orders.find((order) => order.id === query.orderId) ?? orders[0];
  const todayParts = casablancaParts();
  const today = `${todayParts.year}-${todayParts.month}-${todayParts.day}`;

  return (
    <div className="space-y-5">
      <h1 className="font-display text-3xl">{t("newDelivery")}</h1>
      <form action={recordDeliveryAction} className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          {t("orders")}
          <select name="orderId" defaultValue={selected?.id} className="mt-1 w-full rounded border border-border px-3 py-2">
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.publicRef} · {order.customerName}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {t("date")}
          <input name="deliveryDate" type="date" defaultValue={today} className="mt-1 w-full rounded border border-border px-3 py-2" />
        </label>
        <label className="block text-sm">
          {t("carrier")}
          <input name="carrier" className="mt-1 w-full rounded border border-border px-3 py-2" />
        </label>
        <label className="block text-sm">
          {t("reference")}
          <input name="courierRef" defaultValue={selected?.courierRef ?? ""} className="mt-1 w-full rounded border border-border px-3 py-2" />
        </label>
        <label className="block text-sm">
          {t("status")}
          <select name="outcome" className="mt-1 w-full rounded border border-border px-3 py-2">
            <option value="PREPARING">{t("toPrepare")}</option>
            <option value="DISPATCHED">{t("inDelivery")}</option>
            <option value="DELIVERED">{t("delivered")}</option>
            <option value="DELIVERY_FAILED">{t("failedDelivery")}</option>
            <option value="RETURN_EXPECTED">{t("returned")}</option>
          </select>
        </label>
        <label className="block text-sm">
          {t("collected")}
          <input
            name="collectedDh"
            defaultValue={formatDhInput(selected?.codCollectedMinor ?? null)}
            className="mt-1 w-full rounded border border-border px-3 py-2"
          />
        </label>
        <button className="min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface">{t("save")}</button>
      </form>
    </div>
  );
}
