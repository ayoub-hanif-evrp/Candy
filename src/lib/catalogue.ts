import {
  collections,
  products,
  type CollectionFixture,
  type ProductFixture,
} from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";

/**
 * Narrow catalogue interface so a later backend can replace fixtures
 * without rewriting storefront components.
 */
export interface CatalogueAdapter {
  listBoxes(): ProductFixture[];
  listProducts(): ProductFixture[];
  listCollections(): CollectionFixture[];
  getProduct(id: string): ProductFixture | undefined;
  localize(
    value: { fr: string; ar: string },
    locale: AppLocale,
  ): string;
}

const fixtureCatalogue: CatalogueAdapter = {
  listBoxes() {
    return products.filter((p) => p.kind === "box");
  },
  listProducts() {
    return products.filter((p) => p.kind === "product");
  },
  listCollections() {
    return collections;
  },
  getProduct(id: string) {
    return products.find((p) => p.id === id);
  },
  localize(value, locale) {
    return value[locale];
  },
};

export function getCatalogue(): CatalogueAdapter {
  return fixtureCatalogue;
}
