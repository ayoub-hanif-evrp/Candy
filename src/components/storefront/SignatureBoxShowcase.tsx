import { buttonClassName } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductImage } from "@/components/storefront/ProductImage";
import type { CatalogueMedia, PackFixture, ProductFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

type PackCard = {
  pack: PackFixture;
  title: string;
  description: string;
  media: CatalogueMedia;
  components: Array<{ product: ProductFixture; label: string }>;
  gifts: string[];
  contentsLabel: string;
  previewLabel: string;
};

type SignatureBoxShowcaseProps = {
  locale: AppLocale;
  eyebrow: string;
  title: string;
  subtitle: string;
  featured: PackCard;
  others: PackCard[];
  detailsCta: string;
  sceneCta?: string;
};

/** Simple equal pack cards — image on top, short copy, one CTA. */
export function SignatureBoxShowcase({
  title,
  subtitle,
  featured,
  others,
  detailsCta,
}: SignatureBoxShowcaseProps) {
  const cards = [featured, ...others];

  return (
    <section id="packs" className="scroll-mt-28 border-y border-border bg-surface/70 py-8 md:py-12">
      <Container className="space-y-6 md:space-y-8">
        <SectionHeading title={title} description={subtitle} />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {cards.map((card) => (
            <article
              key={card.pack.id}
              id={`pack-${card.pack.id}`}
              className="scroll-mt-28 flex flex-col gap-4"
            >
              <Link
                href={`/coffrets/${card.pack.slug}`}
                className="relative block aspect-[4/3] overflow-hidden rounded-2xl border border-border/40 bg-canvas no-underline"
              >
                <ProductImage
                  media={card.media}
                  alt={card.title}
                  aspect="auto"
                  fillParent
                  className="h-full w-full rounded-none bg-transparent"
                  imgClassName="object-contain object-center p-3"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </Link>
              <div className="flex flex-1 flex-col gap-2">
                <h3 className="font-display text-2xl text-espresso">
                  <Link
                    href={`/coffrets/${card.pack.slug}`}
                    className="no-underline hover:text-brand"
                  >
                    {card.title}
                  </Link>
                </h3>
                <p className="line-clamp-3 text-sm text-muted text-pretty">
                  {card.description}
                </p>
                <p className="text-xs text-muted/80">
                  {card.components.map((c) => c.label).join(" · ")}
                  {card.gifts.length
                    ? ` · ${card.gifts.map((g) => g.replace(/\s*\(.*\)\s*$/, "")).join(" · ")}`
                    : ""}
                </p>
                <Link
                  href={`/coffrets/${card.pack.slug}`}
                  className={buttonClassName(
                    "primary",
                    "mt-auto no-underline self-start",
                  )}
                >
                  {detailsCta}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
