import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { availableOf, packAvailability } from "@/lib/commerce/inventory";
import { getCatalogue } from "@/lib/catalogue";
import { stockAdjustAction } from "@/app/[locale]/admin/actions";
import type { AppLocale } from "@/i18n/routing";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import { listActiveStockUnits, stockUnitLabels } from "@/lib/catalog/admin-queries";
import { formatAdminDate } from "@/lib/admin/time";

export default async function AdminStockPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ low?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const catalogue = await getCatalogue();
  const units = await listActiveStockUnits();
  const labels = await stockUnitLabels(locale);
  const movements = await prisma.stockMovement.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  const commercial = await getCommercialMap();
  const stockMap = new Map(
    units.map((unit) => [
      unit.id,
      {
        onHand: unit.onHand,
        reserved: unit.reserved,
        available: availableOf(unit.onHand, unit.reserved),
        lowStock: unit.lowStock,
      },
    ]),
  );
  const shortagePacks = catalogue.listPacks().flatMap((pack) => {
    const overlay = commercial.get(pack.id);
    const offer = {
      id: pack.id,
      kind: "pack" as const,
      priceMinor: overlay?.priceMinor ?? null,
      published: overlay?.published ?? true,
      orderable: overlay?.orderable ?? false,
      titleFr: pack.publicTitle.fr,
      titleAr: pack.publicTitle.ar,
      componentIds: pack.componentIds,
      giftIds: pack.giftIds ?? [],
      componentQuantities: pack.componentQuantities,
      giftQuantities: pack.giftQuantities,
    };
    const boxes = packAvailability(offer, stockMap);
    return boxes <= 1 ? [{ pack, boxes }] : [];
  });

  const visible = units.filter((unit) =>
    query.low === "1"
      ? availableOf(unit.onHand, unit.reserved) <= unit.lowStock
      : true,
  );

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("stock")}</h1>
      <ul className="space-y-4">
        {visible.map((unit) => {
          const product = catalogue.getProduct(unit.id);
          const accessory = catalogue.getAccessory(unit.id);
          const title = product
            ? catalogue.localize(product.title, locale as AppLocale)
            : accessory
              ? catalogue.localize(accessory.title, locale as AppLocale)
              : (labels.get(unit.id) ?? unit.id);
          const available = availableOf(unit.onHand, unit.reserved);
          return (
            <li key={unit.id} className="rounded-[0.75rem] bg-surface p-4 hairline">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="mt-2 text-sm tabular-nums">
                    {t("onHand")} {unit.onHand} · {t("reserved")} {unit.reserved} ·{" "}
                    <strong>
                      {t("available")} {available}
                    </strong>
                    {available <= unit.lowStock ? ` · ${t("lowStock")}` : ""}
                  </p>
                </div>
                <form action={stockAdjustAction} className="flex flex-wrap gap-2 text-sm">
                  <input type="hidden" name="stockUnitId" value={unit.id} />
                  <input type="hidden" name="locale" value={locale} />
                  <input
                    name="delta"
                    type="number"
                    required
                    className="w-20 rounded border border-border px-2 py-1"
                  />
                  <select name="reason" className="rounded border border-border px-2 py-1" defaultValue="inbound">
                    <option value="inbound">{t("inbound")}</option>
                    <option value="correction">{t("correction")}</option>
                    <option value="loss">{t("loss")}</option>
                  </select>
                  <input name="note" placeholder={t("note")} className="rounded border border-border px-2 py-1" />
                  <button className="rounded bg-brand px-3 py-1 text-surface">{t("apply")}</button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">{t("shortageBoxes")}</h2>
        <ul className="text-sm">
          {shortagePacks.map(({ pack, boxes }) => (
            <li key={pack.id}>
              {catalogue.localize(pack.publicTitle, locale as AppLocale)} · {t("boxesPossible")}: {boxes}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">{t("movements")}</h2>
        <ul className="divide-y divide-border rounded-[0.75rem] bg-surface text-sm hairline">
          {movements.map((movement) => (
            <li key={movement.id} className="flex justify-between px-4 py-2">
              <span>
                {labels.get(movement.stockUnitId) ?? movement.stockUnitId} · {t(movement.reason)} · {movement.deltaOnHand}
              </span>
              <span className="text-muted">{formatAdminDate(movement.createdAt, locale)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
