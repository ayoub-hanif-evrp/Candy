import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { auth } from "@/auth";
import { getOrderMode } from "@/lib/commerce/order-mode";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await auth();
  const t = await getTranslations("admin");
  const mode = getOrderMode();
  const modeLabel =
    mode === "live" ? t("modeLive") : mode === "test" ? t("modeTest") : t("modeDisabled");

  if (!session?.user) {
    return <div className="min-h-dvh bg-ivory text-espresso">{children}</div>;
  }

  return (
    <AdminShell
      locale={locale}
      modeLabel={modeLabel}
      roleLabel={session.user.role === "owner" ? t("roleOwner") : t("roleOperator")}
      labels={{
        dashboard: t("dashboard"),
        orders: t("orders"),
        catalogue: t("catalogue"),
        products: t("products"),
        categories: t("categories"),
        collections: t("collections"),
        packs: t("packs"),
        media: t("media"),
        stock: t("stock"),
        cod: t("cod"),
        boutique: t("boutique"),
        settings: t("settings"),
        viewShop: t("viewShop"),
        workspace: t("workspace"),
        searchPlaceholder: t("searchPlaceholder"),
        searchSubmit: t("searchSubmit"),
        account: t("account"),
        signOut: t("signOut"),
        create: t("create"),
        collapseSidebar: t("collapseSidebar"),
        expandSidebar: t("expandSidebar"),
      }}
    >
      {children}
    </AdminShell>
  );
}
