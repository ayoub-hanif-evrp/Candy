import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export default async function AdminLoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await auth();
  if (session?.user) redirect(`/${locale}/admin`);
  const t = await getTranslations("admin");

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-16">
      <h1 className="font-display text-3xl text-espresso">{t("loginTitle")}</h1>
      <AdminLoginForm locale={locale} />
    </div>
  );
}
