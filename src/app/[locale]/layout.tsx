import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Cormorant_Garamond, Inter, Cairo, Aref_Ruqaa } from "next/font/google";
import { CartProvider } from "@/components/cart/CartProvider";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { StorefrontChrome } from "@/components/storefront/StorefrontChrome";
import { WhatsAppFab } from "@/components/storefront/WhatsAppFab";
import { getDirection } from "@/config/locales";
import { routing, type AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import "@/styles/globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const ruqaa = Aref_Ruqaa({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-ruqaa",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: t("homeTitle"),
    description: t("homeDescription"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = getDirection(locale as AppLocale);
  const t = await getTranslations({ locale, namespace: "a11y" });
  const catalogue = getCatalogue();
  const knownIds = [
    ...catalogue.listProducts().map((p) => p.id),
    ...catalogue.listPacks().map((p) => p.id),
  ];

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${cormorant.variable} ${inter.variable} ${cairo.variable} ${ruqaa.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <NextIntlClientProvider messages={messages}>
          <CartProvider knownIds={knownIds}>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-brand focus:px-4 focus:py-2 focus:text-surface"
            >
              {t("skip")}
            </a>
            <SiteHeader />
            <main id="main">{children}</main>
            <StorefrontChrome hideOn={["admin", "checkout"]}>
              <SiteFooter />
            </StorefrontChrome>
            <WhatsAppFab />
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
