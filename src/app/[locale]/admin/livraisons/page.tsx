import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { formatMad } from "@/lib/money";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { auth } from "@/auth";
import { updateZoneAction } from "@/app/[locale]/admin/actions";
import { formatDhInput } from "@/lib/money-parse";

export default async function AdminCodPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const session = await auth();
  const [orders, zones] = await Promise.all([
    prisma.order.findMany({
      where: { status: "DELIVERED" },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.deliveryZone.findMany({ orderBy: { key: "asc" } }),
  ]);

  const expected = orders.reduce((sum, order) => sum + order.totalMinor, 0);
  const collected = orders.reduce((sum, order) => sum + (order.codCollectedMinor ?? 0), 0);
  const remitted = orders.reduce((sum, order) => sum + (order.codRemittedMinor ?? 0), 0);
  const fees = orders.reduce((sum, order) => sum + (order.codFeeMinor ?? 0), 0);

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">{t("cod")}</h1>
      {session?.user.role === "owner" ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            [t("expected"), expected],
            [t("collected"), collected],
            [t("remitted"), remitted],
            [t("fees"), fees],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-[0.75rem] bg-surface p-4 hairline">
              <p className="text-sm text-muted">{label}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {formatMad(Number(value), locale)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted">{t("ownerOnly")}</p>
      )}

      <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/admin/orders/${order.id}`}
              className="grid gap-1 px-4 py-3 text-sm no-underline hover:bg-ivory md:grid-cols-[1fr_1fr_auto]"
            >
              <span>{order.publicRef}</span>
              <span>{t(`codStatuses.${order.codStatus}`)}</span>
              <span className="tabular-nums">{formatMad(order.totalMinor, locale)}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="space-y-4">
        <h2 className="text-lg font-medium">{t("settings")}</h2>
        {zones.map((zone) => (
          <form
            key={zone.key}
            action={updateZoneAction}
            className="flex flex-wrap items-center gap-3 rounded-[0.75rem] bg-surface p-4 text-sm hairline"
          >
            <input type="hidden" name="key" value={zone.key} />
            <input type="hidden" name="locale" value={locale} />
            <input
              name="labelFr"
              defaultValue={zone.labelFr}
              className="rounded border border-border px-2 py-1"
            />
            <input
              name="labelAr"
              defaultValue={zone.labelAr}
              className="rounded border border-border px-2 py-1"
            />
            <label>
              {t("zoneFee")}
              <input
                name="feeDh"
                defaultValue={formatDhInput(zone.feeMinor)}
                className="ms-2 w-24 rounded border border-border px-2 py-1"
              />
            </label>
            <label className="flex items-center gap-1">
              <input type="checkbox" name="enabled" defaultChecked={zone.enabled} />
              {t("enabled")}
            </label>
            <button className="rounded bg-brand px-3 py-1 text-surface">{t("save")}</button>
          </form>
        ))}
      </section>
    </div>
  );
}
