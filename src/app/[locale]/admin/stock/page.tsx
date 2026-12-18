import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { availableOf } from "@/lib/commerce/inventory";
import { getCatalogue } from "@/lib/catalogue";
import { stockAdjustAction } from "@/app/[locale]/admin/actions";
import type { AppLocale } from "@/i18n/routing";

export default async function AdminStockPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const catalogue = getCatalogue();
  const units = await prisma.stockUnit.findMany({ orderBy: { id: "asc" } });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("stock")}</h1>
      <p className="text-sm text-muted">
        Packs are virtual — availability is the floor of component units
        (including bridal glove).
      </p>
      <ul className="space-y-4">
        {units.map((unit) => {
          const product = catalogue.getProduct(unit.id);
          const accessory = catalogue.getAccessory(
            unit.id as "kessa-glove",
          );
          const title =
            product
              ? catalogue.localize(product.title, locale as AppLocale)
              : accessory
                ? catalogue.localize(accessory.title, locale as AppLocale)
                : unit.id;
          const available = availableOf(unit.onHand, unit.reserved);
          return (
            <li
              key={unit.id}
              className="rounded-[var(--radius-md)] bg-surface p-4 hairline"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-xs text-muted">{unit.id}</p>
                  <p className="mt-2 text-sm tabular-nums">
                    on-hand {unit.onHand} · reserved {unit.reserved} ·{" "}
                    <strong>available {available}</strong>
                    {available <= unit.lowStock ? " · low" : ""}
                  </p>
                </div>
                <form action={stockAdjustAction} className="flex flex-wrap gap-2 text-sm">
                  <input type="hidden" name="stockUnitId" value={unit.id} />
                  <input type="hidden" name="locale" value={locale} />
                  <input
                    name="delta"
                    type="number"
                    required
                    placeholder="+/-"
                    className="w-20 rounded border border-border px-2 py-1"
                  />
                  <select
                    name="reason"
                    className="rounded border border-border px-2 py-1"
                    defaultValue="inbound"
                  >
                    <option value="inbound">inbound</option>
                    <option value="correction">correction</option>
                    <option value="loss">loss</option>
                  </select>
                  <input
                    name="note"
                    placeholder="note"
                    className="rounded border border-border px-2 py-1"
                  />
                  <button
                    type="submit"
                    className="rounded bg-brand px-3 py-1 text-surface"
                  >
                    Apply
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
