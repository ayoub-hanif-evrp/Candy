import Image from "next/image";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { visibleMediaWhere } from "@/lib/catalog/admin-queries";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { deleteMediaAssetAction } from "@/app/[locale]/admin/catalog-actions";
import { auth } from "@/auth";

export default async function AdminMediaPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; linked?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  await requireAdmin(locale);
  const t = await getTranslations("admin");
  const session = await auth();
  const assets = await prisma.mediaAsset.findMany({
    where: visibleMediaWhere,
    include: { _count: { select: { links: true } } },
    orderBy: { createdAt: "desc" },
  });
  const filtered = assets.filter((asset) => {
    if (query.q && !asset.originalKey.includes(query.q) && !asset.publicPath.includes(query.q)) {
      return false;
    }
    if (query.linked === "yes" && asset._count.links === 0) return false;
    if (query.linked === "no" && asset._count.links > 0) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t("media")}</h1>
      <MediaUploader label={t("upload")} locale={locale} />
      <form className="flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={query.q}
          className="min-h-11 rounded border border-border bg-surface px-3 text-sm"
        />
        <select
          name="linked"
          defaultValue={query.linked ?? ""}
          className="min-h-11 rounded border border-border bg-surface px-3 text-sm"
        >
          <option value="">{t("all")}</option>
          <option value="yes">{t("linked")}</option>
          <option value="no">{t("unlinked")}</option>
        </select>
        <button className="min-h-11 rounded bg-brand px-4 text-sm text-surface">{t("filter")}</button>
      </form>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
        {filtered.map((asset) => (
          <li key={asset.id} className="space-y-2 rounded-[0.75rem] bg-surface p-3 hairline">
            <Image
              src={asset.thumbPath}
              alt=""
              width={160}
              height={160}
              className="h-28 w-full object-contain"
            />
            <p className="text-xs text-muted">
              {asset.width}×{asset.height} · {t("usageCount")}: {asset._count.links}
            </p>
            <MediaUploader
              label={t("replaceAsset")}
              locale={locale}
              replaceAssetId={asset.id}
            />
            {session?.user.role === "owner" ? (
              <form action={deleteMediaAssetAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="assetId" value={asset.id} />
                <button className="text-xs text-error" disabled={asset._count.links > 0}>
                  {asset._count.links > 0 ? t("deleteBlocked") : t("deleteAsset")}
                </button>
              </form>
            ) : null}
          </li>
        ))}
      </ul>
      {filtered.length === 0 ? <p className="text-sm text-muted">{t("emptyMedia")}</p> : null}
    </div>
  );
}
