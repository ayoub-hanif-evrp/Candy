import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { CartPageClient } from "@/components/cart/CartPageClient";
import { getCatalogue } from "@/lib/catalogue";
import type { AppLocale } from "@/i18n/routing";

export default async function PanierPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  setRequestLocale(localeParam);
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("cart");
  const catalogue = getCatalogue();

  const displayLines = [
    ...catalogue.listProducts().map((product) => {
      const media = catalogue.getPrimaryMedia(product);
      return {
        id: product.id,
        kind: "product" as const,
        title: catalogue.localize(product.title, locale),
        thumbSrc: media?.thumbSrc ?? media?.src,
        href: `/produits/${product.slug}`,
      };
    }),
    ...catalogue.listPacks().map((pack) => {
      const media = catalogue.getPrimaryMedia(pack, ["closed", "open", "primary"]);
      return {
        id: pack.id,
        kind: "pack" as const,
        title: catalogue.localize(pack.publicTitle, locale),
        thumbSrc: media?.thumbSrc ?? media?.src,
        href: `/coffrets/${pack.slug}`,
      };
    }),
  ];

  return (
    <div className="bg-canvas pb-20">
      <h1 className="sr-only">{t("title")}</h1>
      <CartPageClient displayLines={displayLines} />
    </div>
  );
}
