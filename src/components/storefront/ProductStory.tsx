import { ProductImage } from "@/components/storefront/ProductImage";
import type { CatalogueMedia } from "@/fixtures/catalogue";
import { cn } from "@/lib/cn";

type ProductStoryProps = {
  heading: string;
  body: string;
  media: CatalogueMedia;
  alt: string;
  reverse?: boolean;
  className?: string;
};

export function ProductStory({
  heading,
  body,
  media,
  alt,
  reverse = false,
  className,
}: ProductStoryProps) {
  return (
    <section
      className={cn(
        "grid items-center gap-6 md:grid-cols-2 md:gap-10",
        className,
      )}
    >
      <div
        className={cn(
          "relative aspect-square overflow-hidden rounded-[var(--radius-md)] bg-ivory",
          reverse && "md:order-2",
        )}
      >
        <ProductImage
          media={media}
          alt={alt}
          aspect="auto"
          fillParent
          sizes="(max-width: 768px) 100vw, 40vw"
          className="h-full w-full bg-transparent"
          imgClassName="object-contain object-center"
        />
      </div>
      <div className={cn("max-w-md space-y-3", reverse && "md:order-1")}>
        <h2 className="heading-section text-espresso text-balance">{heading}</h2>
        <p className="text-base leading-relaxed text-ink-soft text-pretty">
          {body}
        </p>
      </div>
    </section>
  );
}
