import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { getCatalogue } from "@/lib/catalogue";
import { updateCatalogueAction } from "@/app/[locale]/admin/actions";
import type { AppLocale } from "@/i18n/routing";
import { formatMad } from "@/lib/money";

export default async function AdminCataloguePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const catalogue = getCatalogue();
  const commercial = await prisma.catalogueCommercial.findMany({
    orderBy: { id: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("catalogue")}</h1>
      <p className="text-sm text-muted">
        Prices in MAD centimes (e.g. 9500 = 95 DH). Edit anytime — seed values
        are placeholders you can overwrite here.
      </p>
      <ul className="space-y-4">
        {commercial.map((row) => {
          const product = catalogue.getProduct(row.id);
          const pack = catalogue.getPack(row.id);
          const title = product
            ? catalogue.localize(product.title, locale as AppLocale)
            : pack
              ? catalogue.localize(pack.publicTitle, locale as AppLocale)
              : row.id;
          return (
            <li
              key={row.id}
              className="rounded-[var(--radius-md)] bg-surface p-4 hairline"
            >
              <form
                action={updateCatalogueAction}
                className="grid gap-3 md:grid-cols-[1.4fr_1fr_auto]"
              >
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="locale" value={locale} />
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-xs text-muted">
                    {row.id} · {row.kind}
                    {row.priceMinor != null
                      ? ` · ${formatMad(row.priceMinor, locale as AppLocale)}`
                      : " · unpriced"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <label className="flex items-center gap-1">
                    price
                    <input
                      name="priceMinor"
                      type="number"
                      defaultValue={row.priceMinor ?? ""}
                      className="w-28 rounded border border-border px-2 py-1"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      name="published"
                      defaultChecked={row.published}
                    />
                    published
                  </label>
                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      name="orderable"
                      defaultChecked={row.orderable}
                    />
                    orderable
                  </label>
                </div>
                <button
                  type="submit"
                  className="h-fit rounded bg-brand px-3 py-2 text-sm text-surface"
                >
                  Save
                </button>
              </form>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
