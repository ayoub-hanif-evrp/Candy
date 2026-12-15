import { getTranslations } from "next-intl/server";
import { Wordmark } from "@/components/brand/Wordmark";
import { Container } from "@/components/ui/Container";

export async function SiteFooter() {
  const t = await getTranslations("footer");

  return (
    <footer className="mt-20 border-t border-border bg-brand text-surface">
      <Container className="grid gap-8 py-12 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Wordmark tone="inverse" size="lg" />
          <p className="font-display text-2xl text-balance">{t("tagline")}</p>
          <p className="font-arabic text-lg opacity-90">{t("arabicTagline")}</p>
        </div>
        <div className="space-y-3 text-sm text-surface/85">
          <p>{t("rights")}</p>
          <p>{t("contact")}</p>
          <p>{t("legal")}</p>
        </div>
      </Container>
    </footer>
  );
}
