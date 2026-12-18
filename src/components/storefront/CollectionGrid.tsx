import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductImage } from "@/components/storefront/ProductImage";
import type {
  CatalogueMedia,
  CollectionFixture,
  PackFixture,
} from "@/fixtures/catalogue";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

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

/**
 * Large photographic category entries — SudBio / Aesop style immersion,
 * Candy palette and honest pack destinations only.
 */
export function CollectionGrid({
  eyebrow,
  title,
  subtitle,
  exploreLabel,
  items,
}: CollectionGridProps) {
  return (
    <section id="collections" className="scroll-mt-28 py-12 md:py-20">
      <Container className="space-y-10 md:space-y-12">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={subtitle}
        />
        <div
          className={cn(
            "grid gap-5 md:gap-6",
            items.length === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4",
          )}
        >
          {items.map(({ collection, media, title: itemTitle, description }) => (
            <Link
              key={collection.id}
              href={collection.href}
              className="group relative block min-h-[22rem] overflow-hidden rounded-[var(--radius-lg)] no-underline md:min-h-[28rem]"
            >
              <ProductImage
                media={media}
                alt={itemTitle}
                aspect="auto"
                className="absolute inset-0 h-full w-full rounded-none"
                imgClassName="object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-espresso/75 via-espresso/20 to-transparent"
                aria-hidden
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 md:p-6">
                <h3 className="font-display text-3xl text-surface md:text-4xl">
                  {itemTitle}
                </h3>
                <p className="max-w-sm text-sm text-surface/85 text-pretty">
                  {description}
                </p>
                <span className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-surface/90">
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
