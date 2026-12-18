import { setRequestLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { ConfirmationClient } from "@/components/cart/ConfirmationClient";

export default async function ConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { locale } = await params;
  const { ref } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("checkout");

  return (
    <div className="bg-canvas pb-20">
      <Container className="space-y-8 py-14 md:py-20">
        <h1 className="font-display text-4xl text-espresso md:text-5xl">
          {t("confirmationTitle")}
        </h1>
        <ConfirmationClient publicRef={ref} />
      </Container>
    </div>
  );
}
