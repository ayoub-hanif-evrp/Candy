"use client";

import { useEffect, useState } from "react";
import { ProductImage } from "@/components/storefront/ProductImage";
import type { CatalogueMedia } from "@/fixtures/catalogue";

/** Alternate photograph only on devices with genuine hover. */
export function HoverCrossfade({
  media,
  sizes,
}: {
  media: CatalogueMedia;
  sizes: string;
}) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setEnabled(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  if (!enabled) return null;

  return (
    <ProductImage
      media={media}
      alt=""
      aspect="auto"
      fillParent
      sizes={sizes}
      className="pointer-events-none h-full w-full rounded-none bg-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      imgClassName="object-contain object-center"
    />
  );
}
