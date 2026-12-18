import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import {
  updateZoneAction,
  updateSettingsAction,
} from "@/app/[locale]/admin/actions";
import { getOrderMode } from "@/lib/commerce/order-mode";
import { auth } from "@/auth";

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const session = await auth();
  const t = await getTranslations("admin");
  const zones = await prisma.deliveryZone.findMany({ orderBy: { key: "asc" } });
  const settings = await prisma.appSettings.findUnique({ where: { id: 1 } });
  const commercial = await prisma.catalogueCommercial.findMany();
  const priced = commercial.filter((c) => c.priceMinor != null && c.orderable);
  const enabledZones = zones.filter((z) => z.enabled);

  const checklist = [
    {
      ok: getOrderMode() !== "disabled",
      label: `Order mode is ${getOrderMode()} (env CANDY_ORDER_MODE)`,
    },
    {
      ok: priced.length > 0,
      label: `${priced.length}/${commercial.length} offers priced & orderable`,
    },
    {
      ok: enabledZones.length > 0,
      label: `${enabledZones.length} delivery zone(s) enabled`,
    },
    {
      ok: Boolean(settings?.privacyNoticeApprovedAt),
      label: "Privacy notice marked approved in settings",
    },
    {
      ok: Boolean(settings?.sellerContact),
      label: "Seller contact configured",
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl">{t("settings")}</h1>
        <p className="mt-2 text-sm text-muted">
          Launch readiness — real gaps only. Live mode also requires founder
          legal/CNDP checks outside this UI.
        </p>
      </div>

      <ul className="space-y-2 rounded-[var(--radius-md)] bg-surface p-4 hairline">
        {checklist.map((item) => (
          <li key={item.label} className="text-sm">
            <span className={item.ok ? "text-success" : "text-error"}>
              {item.ok ? "OK" : "MISSING"}
            </span>{" "}
            — {item.label}
          </li>
        ))}
      </ul>

      <section className="space-y-4">
        <h2 className="font-display text-2xl">Delivery zones</h2>
        {zones.map((zone) => (
          <form
            key={zone.key}
            action={updateZoneAction}
            className="flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] bg-surface p-4 hairline text-sm"
          >
            <input type="hidden" name="key" value={zone.key} />
            <input type="hidden" name="locale" value={locale} />
            <span className="min-w-40 font-medium">
              {zone.labelFr} / {zone.labelAr}
            </span>
            <label>
              fee (centimes)
              <input
                name="feeMinor"
                type="number"
                defaultValue={zone.feeMinor}
                className="ms-2 w-28 rounded border border-border px-2 py-1"
              />
            </label>
            <label className="flex items-center gap-1">
              <input
                type="checkbox"
                name="enabled"
                defaultChecked={zone.enabled}
              />
              enabled
            </label>
            <button
              type="submit"
              className="rounded bg-brand px-3 py-1 text-surface"
            >
              Save
            </button>
          </form>
        ))}
      </section>

      {session?.user.role === "owner" ? (
        <section className="space-y-4">
          <h2 className="font-display text-2xl">Owner settings</h2>
          <form
            action={updateSettingsAction}
            className="space-y-3 rounded-[var(--radius-md)] bg-surface p-4 hairline"
          >
            <input type="hidden" name="locale" value={locale} />
            <label className="block text-sm">
              Seller contact
              <input
                name="sellerContact"
                defaultValue={settings?.sellerContact ?? ""}
                className="mt-1 w-full rounded border border-border px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              Return policy summary
              <textarea
                name="returnPolicySummary"
                defaultValue={settings?.returnPolicySummary ?? ""}
                rows={3}
                className="mt-1 w-full rounded border border-border px-3 py-2"
              />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="approvePrivacy"
                defaultChecked={Boolean(settings?.privacyNoticeApprovedAt)}
              />
              Mark privacy notice approved (operational flag only)
            </label>
            <button
              type="submit"
              className="rounded bg-brand px-4 py-2 text-sm text-surface"
            >
              Save settings
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
