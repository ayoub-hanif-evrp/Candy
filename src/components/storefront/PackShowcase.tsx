import { ArrowRight } from "lucide-react";
import { Price } from "@/components/ui/Price";
import { ProductImage } from "@/components/storefront/ProductImage";
import { Container } from "@/components/ui/Container";
import type { CatalogueMedia, PackFixture } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

export type PackShowcaseItem = {
  pack: PackFixture;
  title: string;
  summary: string;
  media?: CatalogueMedia;
  priceMinor: number | null;
};

type PackShowcaseProps = {
  title: string;
  shopLabel: string;
  items: PackShowcaseItem[];
  locale: AppLocale;
};

export function PackShowcase({
  title,
  shopLabel,
  items,
  locale,
}: PackShowcaseProps) {
  return (
    <section id="coffrets" className="scroll-mt-28 py-12 md:py-16">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="heading-section text-espresso">{title}</h2>
          <Link
            href="/boutique"
            className="inline-flex items-center gap-1 text-sm text-brand no-underline hover:underline"
          >
            {shopLabel}
            <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.6} aria-hidden />
          </Link>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.pack.id}
              href={`/coffrets/${item.pack.slug}`}
              className="group flex flex-col no-underline"
            >
              <div className="relative aspect-square overflow-hidden bg-canvas">
                {item.media ? (
                  <ProductImage
                    media={item.media}
                    alt={item.title}
                    aspect="auto"
                    fillParent
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="h-full w-full bg-transparent"
                    imgClassName="object-contain object-center"
                  />
                ) : null}
              </div>
              <div className="flex items-start justify-between gap-3 pt-4">
                <div className="space-y-1">
                  <h3 className="font-display text-[1.35rem] leading-snug text-espresso group-hover:text-brand">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted">{item.summary}</p>
                  {item.priceMinor != null ? (
                    <Price minorUnits={item.priceMinor} locale={locale} />
                  ) : null}
                </div>
                <ArrowRight
                  className="mt-1 size-5 shrink-0 text-brand rtl:rotate-180"
                  strokeWidth={1.6}
                  aria-hidden
                />
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
