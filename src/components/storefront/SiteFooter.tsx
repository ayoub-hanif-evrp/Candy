import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/brand/BrandMark";
import { Container } from "@/components/ui/Container";
import { Link } from "@/i18n/navigation";
import { siteConfig, whatsappHref } from "@/config/site";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");
  const tContact = await getTranslations("contact");

  const shop = [
    { href: "/coffrets", label: tNav("boxes") },
    { href: "/boutique", label: tNav("products") },
    { href: "/collections/hammam", label: tNav("hammam") },
    { href: "/collections/cheveux", label: tNav("hair") },
  ] as const;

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
    <footer className="mt-20 border-t border-brand-deep/20 bg-brand text-surface md:mt-28">
      <Container className="grid gap-12 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr] md:gap-8 md:py-16">
        <div className="space-y-5 md:pe-6">
          <BrandMark logoSize="xl" tone="inverse" />
          <p className="font-display text-2xl leading-snug text-balance opacity-95 md:text-3xl">
            {t("tagline")}
          </p>
          <p className="font-arabic text-lg opacity-80">{t("arabicTagline")}</p>
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-sm text-surface/90 no-underline underline-offset-4 hover:underline"
          >
            {tContact("whatsappCta")} · {siteConfig.contact.phoneDisplay}
          </a>
        </div>

        <FooterCol title={t("shop")}>
          {shop.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-10 w-fit text-surface/85 no-underline hover:text-surface"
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
              className="min-h-10 w-fit text-surface/85 no-underline hover:text-surface"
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
              className="min-h-10 w-fit text-surface/85 no-underline hover:text-surface"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/#story"
            className="min-h-10 w-fit text-surface/85 no-underline hover:text-surface"
          >
            {tNav("about")}
          </Link>
        </FooterCol>
      </Container>
      <div className="border-t border-surface/15">
        <Container className="flex flex-col gap-2 py-5 text-xs text-surface/65 sm:flex-row sm:justify-between">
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
    <div className="space-y-4 text-sm">
      <p className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-surface/55">
        {title}
      </p>
      <nav className="flex flex-col gap-1.5">{children}</nav>
    </div>
  );
}
