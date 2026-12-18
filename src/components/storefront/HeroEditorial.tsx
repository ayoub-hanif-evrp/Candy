import { buttonClassName } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ProductImage } from "@/components/storefront/ProductImage";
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
 * Flagship first viewport — editorial magazine plane (Aesop/VB Beauty aura)
 * on Candy Board 5 tokens. Photography full-bleed; brand-led copy.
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
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="flex flex-col lg:grid lg:min-h-[min(92vh,56rem)] lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
        <div className="relative order-1 min-h-[72vw] w-full max-h-[30rem] sm:min-h-[460px] lg:order-2 lg:max-h-none lg:min-h-full">
          <ProductImage
            media={media}
            alt={imageAlt}
            priority
            aspect="auto"
            className="absolute inset-0 h-full w-full rounded-none"
            imgClassName="object-cover scale-[1.02]"
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/25 via-transparent to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-transparent lg:to-canvas/20"
            aria-hidden
          />
        </div>

        <div className="order-2 flex items-center ambient-canvas film-grain lg:order-1">
          <Container className="relative py-12 md:py-16 lg:py-20 lg:pe-12 xl:pe-20">
            <div className="flex w-full max-w-xl flex-col gap-6 lg:gap-7">
              <p className="eyebrow reveal">{eyebrow}</p>
              <div className="editorial-rule reveal reveal-delay-1" />
              <h1 className="font-display display-fluid text-espresso text-balance break-words reveal reveal-delay-1">
                {headline}
              </h1>
              <p className="font-arabic text-xl text-brand md:text-2xl reveal reveal-delay-2">
                {arabicLine}
              </p>
              <p className="max-w-md text-base text-ink-soft md:text-lg text-pretty reveal reveal-delay-2">
                {description}
              </p>
              <div className="flex flex-wrap gap-3 pt-2 reveal reveal-delay-3">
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
          </Container>
        </div>
      </div>
    </section>
  );
}
