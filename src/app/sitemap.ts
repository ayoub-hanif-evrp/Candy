import type { MetadataRoute } from "next";
import { getCatalogue } from "@/lib/catalogue";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalogue = await getCatalogue();
  const locales = ["fr", "ar"] as const;
  const staticPaths = [
    "",
    "/boutique",
    "/coffrets",
    "/livraison",
    "/retours",
    "/contact",
    "/cgv",
    "/confidentialite",
    "/histoire",
    "/suivi",
  ];

  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({ url: `${BASE}/${locale}${path}`, changeFrequency: "weekly" });
    }
    for (const product of catalogue.listProducts()) {
      entries.push({
        url: `${BASE}/${locale}/produits/${product.slug}`,
        changeFrequency: "weekly",
      });
    }
    for (const pack of catalogue.listPacks()) {
      entries.push({
        url: `${BASE}/${locale}/coffrets/${pack.slug}`,
        changeFrequency: "weekly",
      });
    }
    for (const collection of catalogue.listCollections()) {
      entries.push({
        url: `${BASE}/${locale}/collections/${collection.slug}`,
        changeFrequency: "weekly",
      });
    }
  }
  return entries;
}
