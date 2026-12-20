import type { CatalogueFilter } from "@/lib/catalogue";
import type { CatalogueFilterType } from "@/components/storefront/CatalogueToolbar";

export function parseCatalogueType(
  value: string | string[] | undefined,
): CatalogueFilterType {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || raw === "all") return "all";
  return raw;
}

export function parseCatalogueQuery(
  value: string | string[] | undefined,
): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim();
}

export function filterFromType(type: CatalogueFilterType): CatalogueFilter {
  if (type === "packs") return { kind: "pack", category: "packs" };
  if (type !== "all") return { kind: "product", category: type };
  return {};
}
