import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductImage } from "@/components/storefront/ProductImage";
import type { CatalogueMedia, ProductFixture } from "@/fixtures/catalogue";
import { Link } from "@/i18n/navigation";

type ProductItem = {
  product: ProductFixture;
  title: string;
  description: string;
  media: CatalogueMedia;
};

type ProductGroup = {
  id: string;
  title: string;
  description: string;
  items: ProductItem[];
};

type ProductSelectionProps = {
  title: string;
  subtitle: string;
  previewLabel: string;
  groups: ProductGroup[];
};

/**
 * Shop-by-gamme organization (SudBio / BYOMA pattern): body then hair,
 * not a flat undifferentiated SKU wall.
 */
export function ProductSelection({
  title,
  subtitle,
  previewLabel,
  groups,
}: ProductSelectionProps) {
  return (
    <section id="products" className="scroll-mt-28 py-12 md:py-20">
      <Container className="space-y-14 md:space-y-16">
        <SectionHeading title={title} description={subtitle} />

        {groups.map((group) => (
          <div key={group.id} id={`products-${group.id}`} className="space-y-8">
            <div className="flex flex-col gap-2 border-b border-border pb-4 md:flex-row md:items-end md:justify-between">
              <h3 className="font-display text-2xl text-espresso md:text-3xl">
                {group.title}
              </h3>
              <p className="max-w-xl text-sm text-muted text-pretty">
                {group.description}
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.items.map(({ product, title: itemTitle, description, media }) => (
                <article
                  key={product.id}
                  id={`product-${product.id}`}
                  className="group flex flex-col gap-4"
                >
                  <Link
                    href={`/produits/${product.slug}`}
                    className="block no-underline"
                  >
                    <ProductImage
                      media={media}
                      alt={itemTitle}
                      preferThumb
                      aspect="square"
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="shadow-[var(--shadow-soft)] transition duration-500 group-hover:shadow-[var(--shadow-lift)]"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col gap-2">
                    <h4 className="font-display text-xl text-espresso">
                      <Link
                        href={`/produits/${product.slug}`}
                        className="no-underline hover:text-brand"
                      >
                        {itemTitle}
                      </Link>
                    </h4>
                    <p className="text-sm text-muted text-pretty">{description}</p>
                    <p className="mt-auto pt-1 text-xs uppercase tracking-[0.14em] text-muted">
                      {previewLabel}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}
