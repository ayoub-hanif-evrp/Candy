import { buttonClassName } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductImage } from "@/components/storefront/ProductImage";
import type { CatalogueMedia, PackFixture, ProductFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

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

function PackContents({
  card,
}: {
  card: PackCard;
}) {
  return (
    <ul className="space-y-1.5 text-sm text-muted">
      <li className="text-xs uppercase tracking-[0.14em] text-espresso/70">
        {card.contentsLabel}
      </li>
      {card.components.map(({ product, label }) => (
        <li key={product.id}>{label}</li>
      ))}
      {card.gifts.map((gift) => (
        <li key={gift} className="italic">
          {gift}
        </li>
      ))}
    </ul>
  );
}

export function SignatureBoxShowcase({
  eyebrow,
  title,
  subtitle,
  featured,
  others,
  detailsCta,
  sceneCta,
}: SignatureBoxShowcaseProps) {
  return (
    <section id="packs" className="scroll-mt-28 border-y border-border bg-surface/70 py-12 md:py-20">
      <Container className="space-y-12 md:space-y-16">
        <SectionHeading eyebrow={eyebrow} title={title} description={subtitle} />

        <article
          id={`pack-${featured.pack.id}`}
          className="scroll-mt-28 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12"
        >
          <ProductImage
            media={featured.media}
            alt={featured.title}
            aspect="square"
            className="shadow-[var(--shadow-lift)]"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          <div className="flex max-w-xl flex-col gap-5">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">
              {featured.previewLabel}
            </p>
            <h3 className="font-display text-3xl text-espresso md:text-4xl text-balance">
              {featured.title}
            </h3>
            <p className="text-base text-muted text-pretty">{featured.description}</p>
            <PackContents card={featured} />
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/coffrets/${featured.pack.slug}`}
                className={buttonClassName("primary", "no-underline")}
              >
                {detailsCta}
              </Link>
              {featured.pack.id === "bridal-pack" && sceneCta ? (
                <a
                  href="#unboxing"
                  className={buttonClassName("secondary", "no-underline")}
                >
                  {sceneCta}
                </a>
              ) : null}
            </div>
          </div>
        </article>

        <div className="grid gap-8 md:grid-cols-2">
          {others.map((card) => (
            <article
              key={card.pack.id}
              id={`pack-${card.pack.id}`}
              className={cn(
                "scroll-mt-28 flex flex-col gap-5 rounded-[var(--radius-lg)] bg-canvas p-4 hairline md:p-5",
              )}
            >
              <Link
                href={`/coffrets/${card.pack.slug}`}
                className="block no-underline"
              >
                <ProductImage
                  media={card.media}
                  alt={card.title}
                  aspect="square"
                  preferThumb
                  sizes="(max-width: 768px) 100vw, 40vw"
                />
              </Link>
              <div className="flex flex-1 flex-col gap-3 px-1 pb-1">
                <h3 className="font-display text-2xl text-espresso">
                  <Link
                    href={`/coffrets/${card.pack.slug}`}
                    className="no-underline hover:text-brand"
                  >
                    {card.title}
                  </Link>
                </h3>
                <p className="text-sm text-muted text-pretty">{card.description}</p>
                <PackContents card={card} />
                <Link
                  href={`/coffrets/${card.pack.slug}`}
                  className="mt-auto pt-2 text-xs uppercase tracking-[0.14em] text-brand no-underline"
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
