import { getLocale, getTranslations } from "next-intl/server";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/ui/Container";
import { Link } from "@/i18n/navigation";
import { siteConfig, whatsappHref } from "@/config/site";
import type { AppLocale } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const tContact = await getTranslations("contact");
  const locale = (await getLocale()) as AppLocale;
  const otherLocale = locale === "fr" ? "ar" : "fr";
  const catalogue = await getCatalogue();

  const shop = [
    { href: "/boutique", label: tNav("shop") },
    { href: "/coffrets", label: tNav("boxes") },
    ...catalogue
      .listCollections()
      .filter((collection) => collection.navVisible !== false)
      .map((collection) => ({
        href: collection.href,
        label: catalogue.localize(collection.title, locale),
      })),
  ];

  const help = [
    { href: "/suivi", label: t("track") },
    { href: "/livraison", label: t("delivery") },
    { href: "/retours", label: t("returns") },
    { href: "/contact", label: t("contactLink") },
  ] as const;

  const legal = [
    { href: "/cgv", label: t("cgv") },
    { href: "/confidentialite", label: t("privacy") },
  ] as const;

  return (
    <footer className="mt-16 border-t border-border bg-ivory md:mt-20">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr_1fr] md:gap-8 md:py-14">
        <div className="space-y-4 md:pe-6">
          <BrandLogo size="xl" />
          <p className="max-w-xs text-sm leading-relaxed text-muted text-pretty">
            {t("tagline")}
          </p>
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-sm text-espresso no-underline hover:text-brand"
          >
            {tContact("whatsappCta")} · {siteConfig.contact.phoneDisplay}
          </a>
        </div>

        <FooterCol title={t("shop")}>
          {shop.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-10 w-fit text-muted no-underline hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </FooterCol>

        <FooterCol title={t("help")}>
          {help.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-10 w-fit text-muted no-underline hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </FooterCol>

        <FooterCol title={t("legal")}>
          {legal.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-10 w-fit text-muted no-underline hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/#story"
            className="min-h-10 w-fit text-muted no-underline hover:text-brand"
          >
            {tNav("about")}
          </Link>
          <Link
            href="/"
            locale={otherLocale}
            className="min-h-10 w-fit text-muted no-underline hover:text-brand"
          >
            {otherLocale === "fr" ? tNav("localeFr") : tNav("localeAr")}
          </Link>
        </FooterCol>
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:justify-between">
          <p>{t("rights")}</p>
          <p>{t("codBadge")}</p>
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3 text-sm">
      <p className="text-sm font-medium text-espresso">{title}</p>
      <nav className="flex flex-col gap-1">{children}</nav>
    </div>
  );
}
