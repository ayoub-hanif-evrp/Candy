import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { getCatalogue } from "@/lib/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "@/components/brand/BrandLogo";

export default async function CommandePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  setRequestLocale(localeParam);
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("checkout");
  const catalogue = await getCatalogue();

  const lineTitles: Record<string, string> = {};
  for (const product of catalogue.listProducts()) {
    lineTitles[product.id] = catalogue.localize(product.title, locale);
  }
  for (const pack of catalogue.listPacks()) {
    lineTitles[pack.id] = catalogue.localize(pack.publicTitle, locale);
  }

  return (
    <div className="bg-canvas pb-20">
      <div className="border-b border-border/80 bg-surface">
        <Container className="flex min-h-14 items-center justify-between py-3">
          <Link href="/" className="no-underline" aria-label="candy.">
            <BrandLogo variant="wordmark" size="md" />
          </Link>
          <Link
            href="/panier"
            className="text-sm text-brand no-underline hover:underline"
          >
            {t("backToBag")}
          </Link>
        </Container>
      </div>
      <Container className="space-y-8 py-10 md:py-14">
        <div className="space-y-2">
          <h1 className="font-display text-4xl text-espresso md:text-5xl">
            {t("title")}
          </h1>
          <p className="text-muted text-pretty">{t("subtitle")}</p>
        </div>
        <CheckoutForm lineTitles={lineTitles} />
      </Container>
    </div>
  );
}
