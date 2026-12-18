import Image from "next/image";
import type { CatalogueMedia } from "@/fixtures/catalogue";
import { cn } from "@/lib/cn";

type ProductImageProps = {
  media: CatalogueMedia;
  alt: string;
  priority?: boolean;
  sizes?: string;
  preferThumb?: boolean;
  className?: string;
  imgClassName?: string;
  aspect?: "square" | "portrait" | "wide" | "auto";
};

const aspectClass = {
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  wide: "aspect-[5/4]",
  auto: "",
} as const;

export function ProductImage({
  media,
  alt,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  preferThumb = false,
  className,
  imgClassName,
  aspect = "square",
}: ProductImageProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-md)] bg-blush/30",
        aspectClass[aspect],
        className,
      )}
    >
      <Image
        src={preferThumb ? media.thumbSrc : media.src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className={cn("object-cover", imgClassName)}
      />
    </div>
  );
}
