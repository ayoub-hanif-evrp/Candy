import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/brand/Wordmark";
import { Container } from "@/components/ui/Container";
import { Link } from "@/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  const tNav = await getTranslations("nav");

  const links = [
    { href: "/coffrets", label: tNav("boxes") },
    { href: "/collections/hammam", label: tNav("hammam") },
    { href: "/boutique", label: tNav("products") },
    { href: "/#story", label: tNav("about") },
    { href: "/#faq", label: t("faq") },
  ] as const;

  return (
    <footer className="mt-16 border-t border-border bg-brand text-surface md:mt-20">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Wordmark tone="inverse" size="lg" />
          <p className="font-display text-2xl text-balance">{t("tagline")}</p>
          <p className="font-arabic text-lg opacity-90">{t("arabicTagline")}</p>
        </div>
        <div className="space-y-6 text-sm text-surface/85">
          <nav aria-label={tNav("menu")} className="flex flex-col gap-2">
            {links.map((link) =>
              link.href.startsWith("/#") ? (
                <a
                  key={link.href}
                  href={link.href}
                  className="min-h-10 w-fit text-surface no-underline hover:underline"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className="min-h-10 w-fit text-surface no-underline hover:underline"
                >
                  {link.label}
                </Link>
              ),
            )}
          </nav>
          <p>{t("rights")}</p>
          <p>{t("contact")}</p>
        </div>
      </Container>
    </footer>
  );
}
