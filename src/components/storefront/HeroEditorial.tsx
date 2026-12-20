import type { CatalogueMedia } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import Image from "next/image";

type HeroEditorialProps = {
  locale: AppLocale;
  eyebrow: string;
  headline: string;
  description: string;
  primaryCta: string;
  ctaHref?: string;
  imageAlt: string;
  media: CatalogueMedia;
};

export function HeroEditorial({
  locale,
  eyebrow,
  headline,
  description,
  primaryCta,
  ctaHref = "#coffrets",
  imageAlt,
  media,
}: HeroEditorialProps) {
  const [firstLine, secondLine] = headline.split("\n");
  const copyDir = locale === "ar" ? "rtl" : "ltr";

  const copy = (
    <div
      className={
        locale === "ar"
          ? "max-w-sm space-y-5"
          : "max-w-md space-y-5 lg:max-w-lg"
      }
      dir={copyDir}
    >
      <p className="text-sm text-muted">{eyebrow}</p>
      <h1 className="display-fluid text-espresso text-balance">
        {firstLine}
        {secondLine ? (
          <>
            <br />
            <span className={locale === "ar" ? "text-brand" : "italic text-brand"}>
              {secondLine}
            </span>
          </>
        ) : null}
      </h1>
      <p className="max-w-md text-base text-ink-soft text-pretty md:text-[1.05rem]">
        {description}
      </p>
      <a
        href={ctaHref}
        className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-sm)] bg-brand px-6 text-sm font-medium text-surface no-underline transition-colors duration-200 hover:bg-brand-deep"
      >
        {primaryCta}
      </a>
    </div>
  );

  return (
    <section className="relative isolate overflow-hidden bg-ivory">
      <div className="md:hidden">
        <div className="relative aspect-[5/4] w-full">
          <Image
            src={media.src}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[80%_22%]"
          />
        </div>
        <div className="bg-canvas px-[var(--candy-gutter)] py-8">{copy}</div>
      </div>

      <div className="relative hidden min-h-[32rem] md:block lg:min-h-[36rem]">
        <Image
          src={media.src}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
            className="object-cover object-[78%_18%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-canvas from-0% via-canvas/55 via-32% to-transparent to-58%"
          aria-hidden
        />
        <div
          className="relative mx-auto flex min-h-[32rem] max-w-[var(--candy-max)] flex-col justify-center px-[var(--candy-gutter)] py-16 lg:min-h-[36rem]"
          dir="ltr"
        >
          {copy}
        </div>
      </div>
    </section>
  );
}
