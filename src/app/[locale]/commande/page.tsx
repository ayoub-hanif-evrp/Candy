import { redirect } from "next/navigation";

export default async function CommandePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${locale}/panier`);
}
