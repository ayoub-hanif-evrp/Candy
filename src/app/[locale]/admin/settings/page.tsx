import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { updateSettingsAction, updateUserRoleAction } from "@/app/[locale]/admin/actions";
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
  const settings = await prisma.appSettings.findUnique({ where: { id: 1 } });
  const commercial = await prisma.catalogueCommercial.findMany();
  const priced = commercial.filter((row) => row.priceMinor != null && row.orderable);
  const zones = await prisma.deliveryZone.findMany();
  const enabledZones = zones.filter((zone) => zone.enabled);
  const mode = getOrderMode();
  const users =
    session?.user.role === "owner"
      ? await prisma.adminUser.findMany({
          orderBy: { email: "asc" },
          select: { id: true, email: true, name: true, role: true },
        })
      : [];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">{t("settings")}</h1>
      <ul className="space-y-2 rounded-[0.75rem] bg-surface p-4 text-sm hairline">
        <li>
          {t("modeLabel")}:{" "}
          {mode === "live" ? t("modeLive") : mode === "test" ? t("modeTest") : t("modeDisabled")}
        </li>
        <li>
          {priced.length}/{commercial.length} · {t("orderable")}
        </li>
        <li>
          {enabledZones.length} · {t("enabled")}
        </li>
      </ul>
      {session?.user.role === "owner" ? (
        <form action={updateSettingsAction} className="space-y-3 rounded-[0.75rem] bg-surface p-4 hairline">
          <input type="hidden" name="locale" value={locale} />
          <label className="block text-sm">
            {t("account")}
            <input
              name="sellerContact"
              defaultValue={settings?.sellerContact ?? ""}
              className="mt-1 w-full rounded border border-border px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            {t("note")}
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
            {t("save")}
          </label>
          <button className="rounded bg-brand px-4 py-2 text-sm text-surface">{t("save")}</button>
        </form>
      ) : (
        <p className="text-sm text-muted">{t("ownerOnly")}</p>
      )}
      {session?.user.role === "owner" ? (
        <section className="space-y-3 rounded-[0.75rem] bg-surface p-4 hairline">
          <h2 className="text-lg font-medium">{t("users")}</h2>
          <ul className="space-y-3">
            {users.map((user) => (
              <li key={user.id} className="flex flex-wrap items-center gap-3 text-sm">
                <span className="min-w-40">{user.email}</span>
                <form action={updateUserRoleAction} className="flex gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="userId" value={user.id} />
                  <select
                    name="role"
                    defaultValue={user.role}
                    className="min-h-11 rounded border border-border px-2"
                  >
                    <option value="owner">{t("roleOwner")}</option>
                    <option value="operator">{t("roleOperator")}</option>
                  </select>
                  <button className="text-brand">{t("save")}</button>
                </form>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">{t("lastOwnerHint")}</p>
        </section>
      ) : null}
    </div>
  );
}
