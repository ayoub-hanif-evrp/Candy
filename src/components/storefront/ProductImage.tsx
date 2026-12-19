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
  fillParent?: boolean;
};

const aspectClass = {
  square: "aspect-square max-h-[18rem] sm:max-h-[20rem]",
  portrait: "aspect-[4/5] max-h-[18rem] md:max-h-[22rem]",
  wide: "aspect-[5/4] max-h-[16rem] sm:max-h-[18rem]",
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
  fillParent = false,
}: ProductImageProps) {
  return (
    <div
      className={cn(
        fillParent ? "absolute inset-0" : "relative",
        "overflow-hidden bg-canvas",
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
        className={cn("object-contain object-center", imgClassName)}
      />
    </div>
  );
}
