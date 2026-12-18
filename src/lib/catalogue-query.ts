import type { CatalogueFilter } from "@/lib/catalogue";
import type { CatalogueFilterType } from "@/components/storefront/CatalogueToolbar";

export function parseCatalogueType(
  value: string | string[] | undefined,
): CatalogueFilterType {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "packs" || raw === "hair" || raw === "body") return raw;
  return "all";
}

export function parseCatalogueQuery(
  value: string | string[] | undefined,
): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim();
}

export function filterFromType(type: CatalogueFilterType): CatalogueFilter {
  if (type === "packs") return { kind: "pack", category: "packs" };
  if (type === "hair") return { kind: "product", category: "hair" };
  if (type === "body") return { kind: "product", category: "body" };
  return {};
}
