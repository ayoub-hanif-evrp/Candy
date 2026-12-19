import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductImage } from "@/components/storefront/ProductImage";
import type { CatalogueMedia } from "@/fixtures/catalogue";
import { Link } from "@/i18n/navigation";
import { buttonClassName } from "@/components/ui/Button";

type ContentLink = {
  id: string;
  label: string;
  href?: string;
  gift?: boolean;
};

type UnboxingEditorialProps = {
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  ctaHref: string;
  caption: string;
  poster: CatalogueMedia;
  alt: string;
  contents: ContentLink[];
  packHref: string;
  packDetailLabel: string;
  contentsHeading: string;
  giftSuffix: string;
};

/** Lifestyle unboxing section — photography only. */
export function UnboxingEditorial({
  eyebrow,
  title,
  description,
  cta,
  ctaHref,
  caption,
  poster,
  alt,
  contents,
  packHref,
  packDetailLabel,
  contentsHeading,
  giftSuffix,
}: UnboxingEditorialProps) {
  return (
    <section
      id="unboxing"
      className="scroll-mt-28 ambient-canvas py-12 md:py-20"
    >
      <Container>
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <figure className="space-y-3">
            <div
              className="relative overflow-hidden rounded-[var(--radius-lg)] shadow-[var(--shadow-lift)]"
              style={{ aspectRatio: "5 / 4" }}
            >
              <ProductImage
                media={poster}
                alt={alt}
                aspect="auto"
                fillParent
                className="h-full w-full rounded-none"
                sizes="(max-width: 768px) 100vw, 56vw"
              />
            </div>
            <figcaption className="text-sm text-muted text-pretty">
              {caption}
            </figcaption>
            <div className="space-y-3">
              <Link
                href={packHref}
                className="inline-flex min-h-11 items-center text-sm font-medium text-brand no-underline hover:underline"
              >
                {packDetailLabel}
              </Link>
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-muted">
                  {contentsHeading}
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {contents.map((item) => (
                    <li key={item.id} className="text-sm text-espresso">
                      {item.href ? (
                        <Link
                          href={item.href}
                          className="no-underline hover:text-brand"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <span>{item.label}</span>
                      )}
                      {item.gift ? (
                        <span className="ms-2 text-xs text-muted">
                          ({giftSuffix})
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </figure>
          <div className="flex max-w-xl flex-col gap-5 lg:sticky lg:top-28">
            <SectionHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
            />
            <div>
              <Link
                href={ctaHref}
                className={buttonClassName("primary", "no-underline")}
              >
                {cta}
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
