import { redirect } from "next/navigation";

export default async function RetiredMediaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${locale}/admin/catalogue/produits`);
}
