import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SceneLabClient } from "@/components/three/SceneLabClient";
import { Link } from "@/i18n/navigation";
import { isDevLabEnabled } from "@/lib/dev-routes";

export default async function SceneLabPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ fallback?: string }>;
}) {
  if (!isDevLabEnabled()) notFound();

  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("sceneLab");
  const tDesign = await getTranslations("designLab");
  const forceFallback = query.fallback === "1";

  return (
    <div className="bg-canvas pb-20">
      <Container className="space-y-8 py-12">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            {t("devOnly")}
          </p>
          <SectionHeading
            title={t("title")}
            description={t("subtitle")}
            action={
              <Link
                href="/design-lab"
                className="text-sm font-medium text-brand no-underline hover:underline"
              >
                {tDesign("title")}
              </Link>
            }
          />
        </div>

        <SceneLabClient
          forceFallback={forceFallback}
          labels={{
            open: t("open"),
            close: t("close"),
            reset: t("reset"),
            stateClosed: t("stateClosed"),
            stateOpening: t("stateOpening"),
            stateOpen: t("stateOpen"),
            stateClosing: t("stateClosing"),
            fallbackTitle: t("fallbackTitle"),
            fallbackDescription: t("fallbackDescription"),
            loading: t("loading"),
            hint: t("hint"),
          }}
        />
      </Container>
    </div>
  );
}
