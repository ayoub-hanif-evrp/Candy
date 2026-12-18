import { setRequestLocale } from "next-intl/server";
import { HomePreview } from "@/components/storefront/HomePreview";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HomePreview />;
}
