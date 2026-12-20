import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import type { AppLocale } from "@/i18n/routing";

export default async function PackingSlipPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: localeParam, id } = await params;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const order = await prisma.order.findUnique({
    where: { id },
    include: { lines: { orderBy: { sortOrder: "asc" } } },
  });
  if (!order) notFound();

  return (
    <article className="mx-auto max-w-2xl space-y-4 bg-surface p-6 print:p-0">
      <h1 className="font-display text-3xl">{order.publicRef}</h1>
      <p>{order.customerName}</p>
      <p>{locale === "ar" ? order.zoneLabelAr : order.zoneLabelFr}</p>
      <p>{order.address}</p>
      <ul className="space-y-2">
        {order.lines.map((line) => (
          <li key={line.id}>
            {locale === "ar" ? line.titleAr : line.titleFr} × {line.quantity}
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">{t("packing")}</p>
    </article>
  );
}
