import { setRequestLocale, getTranslations } from "next-intl/server";
import { AdminNav } from "@/components/admin/AdminNav";
import { auth } from "@/auth";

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

  return (
    <div className="min-h-dvh bg-canvas text-espresso">
      {session?.user ? (
        <AdminNav
          locale={locale}
          labels={{
            dashboard: t("dashboard"),
            orders: t("orders"),
            stock: t("stock"),
            catalogue: t("catalogue"),
            settings: t("settings"),
          }}
          signOutLabel={t("signOut")}
        />
      ) : null}
      <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
    </div>
  );
}
