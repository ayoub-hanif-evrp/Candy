import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductImage } from "@/components/storefront/ProductImage";
import type {
  CatalogueMedia,
  CollectionFixture,
  PackFixture,
} from "@/fixtures/catalogue";
import { Link } from "@/i18n/navigation";

type CollectionGridProps = {
  eyebrow?: string;
  title: string;
  subtitle: string;
  exploreLabel: string;
  items: Array<{
    collection: CollectionFixture;
    pack: PackFixture;
    media: CatalogueMedia;
    title: string;
    description: string;
  }>;
};

/** Equal rounded tiles with lifestyle banners (woman + pack). */
export function CollectionGrid({
  eyebrow,
  title,
  subtitle,
  exploreLabel,
  items,
}: CollectionGridProps) {
  return (
    <section id="collections" className="scroll-mt-28 py-8 md:py-12">
      <Container className="space-y-6 md:space-y-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={subtitle}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
          {items.map(({ collection, media, title: itemTitle, description }) => (
            <Link
              key={collection.id}
              href={collection.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-surface no-underline shadow-[var(--shadow-soft)] transition hover:border-brand/30"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-canvas">
                <ProductImage
                  media={media}
                  alt={itemTitle}
                  aspect="auto"
                  fillParent
                  className="h-full w-full rounded-none bg-transparent"
                  imgClassName="object-cover object-center transition duration-500 group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 50vw, 33vw"
                />
              </div>
              <div className="flex flex-col gap-1.5 border-t border-border/40 px-4 py-3.5">
                <h3 className="font-display text-2xl text-espresso">{itemTitle}</h3>
                <p className="line-clamp-2 text-sm text-muted text-pretty">
                  {description}
                </p>
                <span className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-brand">
                  {exploreLabel}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
