import { BrandLogo } from "@/components/brand/BrandLogo";
import type { CatalogueMedia } from "@/fixtures/catalogue";
import { cn } from "@/lib/cn";
import Image from "next/image";

type HeroEditorialProps = {
  eyebrow: string;
  headline: string;
  arabicLine: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  imageAlt: string;
  media: CatalogueMedia;
  hideArabicLine?: boolean;
};

const heroBtn =
  "inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] px-5 text-sm font-medium no-underline transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus";

/**
 * Split hero: solid copy panel + full photo (no letterbox gray voids).
 */
export function HeroEditorial({
  eyebrow,
  headline,
  arabicLine,
  description,
  primaryCta,
  secondaryCta,
  imageAlt,
  media,
  hideArabicLine = false,
}: HeroEditorialProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/40 bg-espresso">
      <div className="grid md:grid-cols-2 md:min-h-[24rem] lg:min-h-[26rem]">
        <div className="relative order-2 min-h-[17rem] sm:min-h-[19rem] md:order-2 md:min-h-full">
          <Image
            src={media.src}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-center"
          />
        </div>

        <div className="order-1 flex flex-col justify-center gap-3 bg-espresso px-5 py-8 text-surface sm:px-8 sm:py-10 md:px-10 lg:px-14">
          <div className="reveal flex items-center gap-3">
            <BrandLogo size="sm" priority className="ring-1 ring-surface/30" />
            <p className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-surface/85">
              {eyebrow}
            </p>
          </div>
          <h1 className="font-display text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.08] text-balance break-words reveal reveal-delay-1">
            {headline}
          </h1>
          {!hideArabicLine ? (
            <p className="font-arabic text-base text-surface/90 md:text-lg reveal reveal-delay-2">
              {arabicLine}
            </p>
          ) : null}
          <p className="max-w-md text-sm text-surface/85 text-pretty reveal reveal-delay-2">
            {description}
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1 reveal reveal-delay-3">
            <a
              href="#packs"
              className={cn(
                heroBtn,
                "bg-brand text-surface shadow-[var(--shadow-soft)] hover:bg-brand-deep",
              )}
            >
              {primaryCta}
            </a>
            <a
              href="#collections"
              className={cn(
                heroBtn,
                "border border-surface/70 bg-surface text-espresso hover:bg-canvas",
              )}
            >
              {secondaryCta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
