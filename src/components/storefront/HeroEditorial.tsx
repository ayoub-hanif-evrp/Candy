import { buttonClassName } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ProductImage } from "@/components/storefront/ProductImage";
import { FadeIn } from "@/components/motion/FadeIn";
import type { CatalogueMedia } from "@/fixtures/catalogue";

type HeroEditorialProps = {
  eyebrow: string;
  headline: string;
  arabicLine: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  imageAlt: string;
  media: CatalogueMedia;
};

/**
 * Flagship first viewport: brand-led copy + dominant photographic plane.
 * Inspired by SudBio/Aesop immersion — Candy keeps Board 5 editorial voice.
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
}: HeroEditorialProps) {
  return (
    <section className="ambient-canvas border-b border-border/70">
      <div className="flex flex-col lg:grid lg:min-h-[min(88vh,52rem)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <div className="relative order-1 min-h-[70vw] w-full max-h-[28rem] sm:min-h-[420px] lg:order-2 lg:max-h-none lg:min-h-full">
          <ProductImage
            media={media}
            alt={imageAlt}
            priority
            aspect="auto"
            className="absolute inset-0 h-full w-full rounded-none"
            imgClassName="object-cover"
            sizes="(max-width: 1024px) 100vw, 55vw"
          />
        </div>

        <Container className="order-2 flex items-center py-10 md:py-14 lg:order-1 lg:py-0 lg:pe-10 xl:pe-16">
          <FadeIn>
            <div className="flex w-full max-w-xl flex-col gap-5 lg:gap-6">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted break-words">
                {eyebrow}
              </p>
              <h1 className="font-display display-fluid text-espresso text-balance break-words">
                {headline}
              </h1>
              <p className="font-arabic text-xl text-brand md:text-2xl">
                {arabicLine}
              </p>
              <p className="max-w-md text-base text-muted md:text-lg text-pretty">
                {description}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#packs"
                  className={buttonClassName("primary", "no-underline")}
                >
                  {primaryCta}
                </a>
                <a
                  href="#collections"
                  className={buttonClassName("secondary", "no-underline")}
                >
                  {secondaryCta}
                </a>
              </div>
            </div>
          </FadeIn>
        </Container>
      </div>
    </section>
  );
}
