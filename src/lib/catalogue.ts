import { cache } from "react";
import type {
  AccessoryFixture,
  CatalogueMedia,
  CollectionFixture,
  LocalizedString,
  PackFixture,
  ProductCategory,
  ProductFixture,
} from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { loadPublishedCatalog, type CatalogSnapshot } from "@/lib/catalog/repository";

export type CatalogueItem = ProductFixture | PackFixture;

export type CatalogueFilterKind = "product" | "pack";
export type CatalogueFilterCategory = ProductCategory | "packs";

export type CatalogueFilter = {
  kind?: CatalogueFilterKind;
  category?: CatalogueFilterCategory;
};

export interface CatalogueAdapter {
  listPacks(): PackFixture[];
  listProducts(): ProductFixture[];
  listCollections(): CollectionFixture[];
  listAccessories(): AccessoryFixture[];
  listCategories(): CatalogSnapshot["categories"];
  homepage(): CatalogSnapshot["homepage"];
  getPack(id: string): PackFixture | undefined;
  getProduct(id: string): ProductFixture | undefined;
  getAccessory(id: string): AccessoryFixture | undefined;
  getProductBySlug(slug: string): ProductFixture | undefined;
  getPackBySlug(slug: string): PackFixture | undefined;
  getCollectionBySlug(slug: string): CollectionFixture | undefined;
  getPackComponents(pack: PackFixture): ProductFixture[];
  getPackGifts(pack: PackFixture): AccessoryFixture[];
  listPacksContainingProduct(productId: string): PackFixture[];
  packsContaining(productId: string): PackFixture[];
  searchCatalogue(query: string, locale: AppLocale): CatalogueItem[];
  filterCatalogue(filter: CatalogueFilter): CatalogueItem[];
  itemHref(item: CatalogueItem): string;
  getPrimaryMedia(
    item: { media: CatalogueMedia[] },
    preferred?: CatalogueMedia["role"][],
  ): CatalogueMedia | undefined;
  getHoverMedia(item: { media: CatalogueMedia[] }): CatalogueMedia | undefined;
  localize(value: LocalizedString, locale: AppLocale): string;
  detailFor(id: string): CatalogSnapshot["details"][string] | undefined;
  complementsFor(id: string): string[];
  listBoxes(): PackFixture[];
  packPieceCount(pack: PackFixture): number;
}

export function packPieceCount(pack: PackFixture): number {
  return pack.componentIds.reduce(
    (sum, id) => sum + (pack.componentQuantities?.[id] ?? 1),
    0,
  );
}

function pickMedia(
  media: CatalogueMedia[],
  preferred: CatalogueMedia["role"][] = ["primary", "closed", "open"],
): CatalogueMedia | undefined {
  for (const role of preferred) {
    const hit = media.find((item) => item.role === role);
    if (hit) return hit;
  }
  return media[0];
}

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function itemSearchBlob(item: CatalogueItem): string {
  const title =
    item.kind === "pack"
      ? `${item.title.fr} ${item.title.ar} ${item.publicTitle.fr} ${item.publicTitle.ar}`
      : `${item.title.fr} ${item.title.ar}`;
  const desc = `${item.shortDescription.fr} ${item.shortDescription.ar}`;
  return normalizeSearch(`${item.slug} ${item.id} ${title} ${desc}`);
}

function matchesQuery(item: CatalogueItem, query: string) {
  const q = normalizeSearch(query);
  if (!q) return true;
  const blob = itemSearchBlob(item);
  return q.split(" ").every((token) => blob.includes(token));
}

function createAdapter(snapshot: CatalogSnapshot): CatalogueAdapter {
  const { products, packs, accessories, collections } = snapshot;

  return {
    listPacks() {
      return packs;
    },
    listBoxes() {
      return packs;
    },
    listProducts() {
      return products;
    },
    listCollections() {
      return collections;
    },
    listAccessories() {
      return accessories;
    },
    listCategories() {
      return snapshot.categories;
    },
    homepage() {
      return snapshot.homepage;
    },
    getPack(id) {
      return packs.find((pack) => pack.id === id);
    },
    getProduct(id) {
      return products.find((product) => product.id === id);
    },
    getAccessory(id) {
      return accessories.find((accessory) => accessory.id === id);
    },
    getProductBySlug(slug) {
      return products.find((product) => product.slug === slug);
    },
    getPackBySlug(slug) {
      return packs.find((pack) => pack.slug === slug);
    },
    getCollectionBySlug(slug) {
      return collections.find((collection) => collection.slug === slug);
    },
    getPackComponents(pack) {
      return pack.componentIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is ProductFixture => Boolean(product));
    },
    getPackGifts(pack) {
      return (pack.giftIds ?? [])
        .map((id) => accessories.find((accessory) => accessory.id === id))
        .filter((accessory): accessory is AccessoryFixture => Boolean(accessory));
    },
    listPacksContainingProduct(productId) {
      return packs.filter((pack) => pack.componentIds.includes(productId));
    },
    packsContaining(productId) {
      return this.listPacksContainingProduct(productId);
    },
    searchCatalogue(query) {
      const all: CatalogueItem[] = [...packs, ...products];
      if (!normalizeSearch(query)) return all;
      return all.filter((item) => matchesQuery(item, query));
    },
    filterCatalogue(filter) {
      const { kind, category } = filter;

      if (category === "packs" || kind === "pack") {
        if (kind === "product") return [];
        return [...packs];
      }

      if (kind === "product" || (category && category !== "packs")) {
        let list = [...products];
        if (category && category !== "packs") {
          list = list.filter((product) =>
            (product.categorySlugs ?? [product.category]).includes(category),
          );
        }
        return list;
      }

      return [...packs, ...products];
    },
    itemHref(item) {
      return item.kind === "pack" ? `/coffrets/${item.slug}` : `/produits/${item.slug}`;
    },
    getPrimaryMedia(item, preferred) {
      return pickMedia(item.media, preferred);
    },
    getHoverMedia(item) {
      const primary = pickMedia(item.media, [
        "primary",
        "closed",
        "open",
        "editorial",
      ]);
      return item.media.find(
        (media) =>
          media !== primary &&
          (media.role === "alternate" ||
            media.role === "contents" ||
            media.role === "open" ||
            media.role === "editorial" ||
            media.role === "unboxed"),
      );
    },
    localize(value, locale) {
      return value[locale];
    },
    detailFor(id) {
      return snapshot.details[id];
    },
    complementsFor(id) {
      return snapshot.complements[id] ?? [];
    },
    packPieceCount(pack) {
      return packPieceCount(pack);
    },
  };
}

export const getCatalogue = cache(async function getCatalogue(): Promise<CatalogueAdapter> {
  return createAdapter(await loadPublishedCatalog());
});

export async function getProductBySlug(slug: string) {
  return (await getCatalogue()).getProductBySlug(slug);
}

export async function getPackBySlug(slug: string) {
  return (await getCatalogue()).getPackBySlug(slug);
}

export async function getCollectionBySlug(slug: string) {
  return (await getCatalogue()).getCollectionBySlug(slug);
}
