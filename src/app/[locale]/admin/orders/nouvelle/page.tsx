import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import type { AppLocale } from "@/i18n/routing";
import { ManualOrderForm } from "@/components/admin/ManualOrderForm";
import { createManualOrderAction } from "@/app/[locale]/admin/actions";
import { casablancaParts } from "@/lib/admin/time";

export default async function NewManualOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale: localeParam } = await params;
  const query = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const items = await prisma.catalogItem.findMany({
    where: { kind: { in: ["product", "pack"] }, lifecycle: "published" },
    include: {
      revisions: {
        where: { status: "published" },
        include: { translations: true },
        take: 1,
      },
    },
  });
  const commercial = await prisma.catalogueCommercial.findMany({
    where: { id: { in: items.map((item) => item.id) } },
  });
  const priceById = new Map(commercial.map((row) => [row.id, row.priceMinor]));
  const todayParts = casablancaParts();
  const today = `${todayParts.year}-${todayParts.month}-${todayParts.day}`;

  return (
    <div className="space-y-5">
      <h1 className="font-display text-3xl">{t("newOrder")}</h1>
      {query.error ? (
        <p className="rounded-[0.75rem] bg-surface px-4 py-3 text-sm text-error hairline">
          {t("orderSaveError")}
        </p>
      ) : null}
      <ManualOrderForm
        locale={locale}
        action={createManualOrderAction}
        today={today}
        choices={items.map((item) => ({
          id: item.id,
          kind: item.kind === "pack" ? "pack" : "product",
          name:
            item.revisions[0]?.translations.find((row) => row.locale === locale)?.name ??
            item.sku,
          priceMinor: priceById.get(item.id) ?? null,
        }))}
        labels={{
          date: t("date"),
          customer: t("customer"),
          phone: t("phone"),
          city: t("city"),
          address: t("addressOptional"),
          note: t("note"),
          addItem: t("addItem"),
          quantity: t("quantity"),
          unitPrice: t("priceDh"),
          remove: t("remove"),
          shipping: t("shippingFee"),
          itemsTotal: t("itemsTotal"),
          finalTotal: t("finalTotal"),
          save: t("save"),
        }}
      />
    </div>
  );
}
