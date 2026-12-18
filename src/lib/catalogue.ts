import {
  accessories,
  collections,
  packs,
  products,
  type AccessoryFixture,
  type CatalogueMedia,
  type CollectionFixture,
  type LocalizedString,
  type PackFixture,
  type ProductCategory,
  type ProductFixture,
} from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";

export type CatalogueItem = ProductFixture | PackFixture;

export type CatalogueFilterKind = "product" | "pack";
export type CatalogueFilterCategory = ProductCategory | "packs";

export type CatalogueFilter = {
  kind?: CatalogueFilterKind;
  category?: CatalogueFilterCategory;
};

/**
 * Narrow catalogue interface so a later backend can replace fixtures
 * without rewriting storefront components.
 */
export interface CatalogueAdapter {
  listPacks(): PackFixture[];
  listProducts(): ProductFixture[];
  listCollections(): CollectionFixture[];
  listAccessories(): AccessoryFixture[];
  getPack(id: string): PackFixture | undefined;
  getProduct(id: string): ProductFixture | undefined;
  getAccessory(id: string): AccessoryFixture | undefined;
  getProductBySlug(slug: string): ProductFixture | undefined;
  getPackBySlug(slug: string): PackFixture | undefined;
  getCollectionBySlug(slug: string): CollectionFixture | undefined;
  getPackComponents(pack: PackFixture): ProductFixture[];
  getPackGifts(pack: PackFixture): AccessoryFixture[];
  listPacksContainingProduct(productId: string): PackFixture[];
  /** Alias for related-pack discovery on product detail. */
  packsContaining(productId: string): PackFixture[];
  searchCatalogue(query: string, locale: AppLocale): CatalogueItem[];
  filterCatalogue(filter: CatalogueFilter): CatalogueItem[];
  itemHref(item: CatalogueItem): string;
  getPrimaryMedia(
    item: { media: CatalogueMedia[] },
    preferred?: CatalogueMedia["role"][],
  ): CatalogueMedia | undefined;
  getHoverMedia(
    item: { media: CatalogueMedia[] },
  ): CatalogueMedia | undefined;
  localize(value: LocalizedString, locale: AppLocale): string;
  /** @deprecated Use listPacks — retained for gradual call-site migration. */
  listBoxes(): PackFixture[];
}

/** Known transliterations / aliases for FR/AR catalogue search. */
const SEARCH_ALIASES: Record<string, string[]> = {
  "aker-fassi-scrub": ["aker fassi", "akerfassi", "عكر", "عكر فاسي", "aker"],
  mchat: ["mchat", "مشاط", "m'chat", "m chat"],
  sidr: ["sidr", "سدر", "cedre", "cèdre"],
  naffa: ["naffa", "نفة", "nafa"],
  "saharan-tabrima": ["tabrima", "تبريمة", "sahraoui", "saharan"],
  "white-sqala": ["sqala", "سقلة", "صقلة", "white sqala"],
  "hair-serum": ["serum", "sérum", "سيروم", "huiles"],
  "hammam-pack": ["hammam", "حمام", "coffret hammam"],
  "bridal-pack": ["mariee", "mariée", "عروس", "bridal"],
  "hair-care-pack": ["cheveux", "شعر", "hair", "rituel cheveux"],
};

function pickMedia(
  media: CatalogueMedia[],
  preferred: CatalogueMedia["role"][] = ["primary", "closed", "open"],
): CatalogueMedia | undefined {
  for (const role of preferred) {
    const hit = media.find((m) => m.role === role);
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

function itemSearchBlob(item: CatalogueItem, _locale: AppLocale): string {
  void _locale;
  const title =
    item.kind === "pack"
      ? `${item.title.fr} ${item.title.ar} ${item.publicTitle.fr} ${item.publicTitle.ar}`
      : `${item.title.fr} ${item.title.ar}`;
  const desc = `${item.shortDescription.fr} ${item.shortDescription.ar}`;
  const aliases = (SEARCH_ALIASES[item.id] ?? []).join(" ");
  return normalizeSearch(
    `${item.slug} ${item.id} ${title} ${desc} ${aliases} ${item.sourceFolder}`,
  );
}

function matchesQuery(item: CatalogueItem, query: string, locale: AppLocale) {
  const q = normalizeSearch(query);
  if (!q) return true;
  const blob = itemSearchBlob(item, locale);
  return q.split(" ").every((token) => blob.includes(token));
}

const fixtureCatalogue: CatalogueAdapter = {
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
  getPack(id) {
    return packs.find((p) => p.id === id);
  },
  getProduct(id) {
    return products.find((p) => p.id === id);
  },
  getAccessory(id) {
    return accessories.find((a) => a.id === id);
  },
  getProductBySlug(slug) {
    return products.find((p) => p.slug === slug);
  },
  getPackBySlug(slug) {
    return packs.find((p) => p.slug === slug);
  },
  getCollectionBySlug(slug) {
    return collections.find((c) => c.slug === slug);
  },
  getPackComponents(pack) {
    return pack.componentIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is ProductFixture => Boolean(p));
  },
  getPackGifts(pack) {
    return (pack.giftIds ?? [])
      .map((id) => accessories.find((a) => a.id === id))
      .filter((a): a is AccessoryFixture => Boolean(a));
  },
  listPacksContainingProduct(productId) {
    return packs.filter((pack) => pack.componentIds.includes(productId));
  },
  packsContaining(productId) {
    return this.listPacksContainingProduct(productId);
  },
  searchCatalogue(query, locale) {
    const all: CatalogueItem[] = [...packs, ...products];
    if (!normalizeSearch(query)) return all;
    return all.filter((item) => matchesQuery(item, query, locale));
  },
  filterCatalogue(filter) {
    const { kind, category } = filter;

    if (category === "packs" || kind === "pack") {
      if (kind === "product") return [];
      return [...packs];
    }

    if (kind === "product" || category === "body" || category === "hair") {
      let list = [...products];
      if (category === "body" || category === "hair") {
        list = list.filter((p) => p.category === category);
      }
      return list;
    }

    return [...packs, ...products];
  },
  itemHref(item) {
    return item.kind === "pack"
      ? `/coffrets/${item.slug}`
      : `/produits/${item.slug}`;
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
    const hover = item.media.find(
      (m) =>
        m !== primary &&
        (m.role === "alternate" ||
          m.role === "contents" ||
          m.role === "open" ||
          m.role === "editorial" ||
          m.role === "unboxed"),
    );
    return hover;
  },
  localize(value, locale) {
    return value[locale];
  },
};

export function getCatalogue(): CatalogueAdapter {
  return fixtureCatalogue;
}

/** Pure helpers mirroring adapter methods for tests and route modules. */
export function getProductBySlug(slug: string) {
  return fixtureCatalogue.getProductBySlug(slug);
}

export function getPackBySlug(slug: string) {
  return fixtureCatalogue.getPackBySlug(slug);
}

export function getCollectionBySlug(slug: string) {
  return fixtureCatalogue.getCollectionBySlug(slug);
}

export function listPacksContainingProduct(productId: string) {
  return fixtureCatalogue.listPacksContainingProduct(productId);
}

export function searchCatalogue(query: string, locale: AppLocale) {
  return fixtureCatalogue.searchCatalogue(query, locale);
}

export function filterCatalogue(filter: CatalogueFilter) {
  return fixtureCatalogue.filterCatalogue(filter);
}
