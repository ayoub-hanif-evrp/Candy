import Image from "next/image";
import { Gift } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import {
  loadAdminItem,
  loadPackComponentSummaries,
} from "@/lib/catalog/admin-queries";
import { ensureDraftRevision } from "@/lib/catalog/ensure-draft";
import { formatDhInput } from "@/lib/money-parse";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { LanguageFields } from "@/components/admin/LanguageFields";
import { Link } from "@/i18n/navigation";
import {
  archiveProductAction,
  createInlineCategoryAction,
  detachMediaAction,
  moveMediaAction,
  publishProductAction,
  restoreProductAction,
  savePackRecipeAction,
  saveProductDraftAction,
  setCoverAction,
  unpublishProductAction,
} from "@/app/[locale]/admin/catalog-actions";
import { notFound } from "next/navigation";
import { UnsavedGuard } from "@/components/admin/UnsavedGuard";
import { PackBuilder } from "@/components/admin/PackBuilder";

export async function ItemEditor({
  locale,
  itemId,
  kind,
  error,
  saved,
}: {
  locale: string;
  itemId: string;
  tab?: string;
  kind: "product" | "pack";
  error?: string;
  saved?: string;
}) {
  const t = await getTranslations("admin");
  await ensureDraftRevision(itemId).catch(() => undefined);
  const data = await loadAdminItem(itemId);
  if (!data || data.item.kind !== kind) notFound();
  const { item, revision, commercial } = data;
  const fr = revision?.translations.find((row) => row.locale === "fr");
  const ar = revision?.translations.find((row) => row.locale === "ar");
  const categories = await prisma.category.findMany({
    where: { lifecycle: { not: "archived" } },
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });
  const assigned = new Set(item.categories.map((row) => row.categoryId));
  const complementIds = new Set(item.complementsFrom.map((row) => row.complementId));
  const catalogChoices = await prisma.catalogItem.findMany({
    where: { lifecycle: { not: "archived" }, kind: { in: ["product", "accessory"] } },
    include: {
      revisions: {
        include: {
          translations: true,
          media: { include: { asset: true }, orderBy: { position: "asc" }, take: 1 },
        },
        orderBy: { revisionNumber: "desc" },
        take: 1,
      },
    },
    orderBy: { sku: "asc" },
  });
  const recipe = revision?.components ?? [];
  const summaries = await loadPackComponentSummaries(
    locale,
    recipe.map((row) => row.stockUnitId),
  );
  const draftPrice = item.draftPriceMinor ?? commercial?.priceMinor ?? null;
  const draftOrderable = item.draftOrderable ?? commercial?.orderable ?? false;
  const base =
    kind === "pack"
      ? `/admin/catalogue/coffrets/${item.id}`
      : `/admin/catalogue/produits/${item.id}`;
  const primaryCategoryId =
    item.categories.find((row) => row.isPrimary)?.categoryId ??
    item.categories[0]?.categoryId ??
    "";

  return (
    <div className="space-y-6">
      <UnsavedGuard formId="item-draft" message={t("unsaved")} />
      {error === "conflict" ? (
        <p className="rounded-[0.75rem] bg-surface px-4 py-3 text-sm text-error hairline">
          {t("conflict")}
        </p>
      ) : error ? (
        <p className="rounded-[0.75rem] bg-surface px-4 py-3 text-sm text-error hairline">
          {t("validation")}
        </p>
      ) : null}
      {saved ? (
        <p className="rounded-[0.75rem] bg-surface px-4 py-3 text-sm hairline">{t("saved")}</p>
      ) : null}

      <form id="item-draft" action={saveProductDraftAction} className="space-y-6">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="itemId" value={item.id} />
        <input type="hidden" name="version" value={item.version} />
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="sku" value={item.sku} />
        <input type="hidden" name="slug" value={revision?.slug ?? item.slug} />
        <input type="hidden" name="tab" value="info" />

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{t(item.lifecycle)}</p>
            <h1 className="font-display text-3xl">
              {(locale === "ar" ? ar?.name : fr?.name) || fr?.name || t("newProduct")}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="min-h-11 rounded-[0.75rem] bg-surface px-4 text-sm hairline">
              {t("saveDraft")}
            </button>
            <Link
              href={`${base}/apercu`}
              className="inline-flex min-h-11 items-center rounded-[0.75rem] px-4 text-sm no-underline hairline"
            >
              {t("preview")}
            </Link>
            <button
              formAction={publishProductAction}
              className="min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface"
            >
              {item.lifecycle === "published" ? t("updatePublish") : t("publish")}
            </button>
          </div>
        </div>

        <section className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
          <label className="block text-sm">
            {t("nameFr")}
            <input
              name="nameFr"
              defaultValue={fr?.name ?? ""}
              className="mt-1 w-full rounded-[0.5rem] border border-border px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            {t("nameAr")}
            <input
              name="nameAr"
              defaultValue={ar?.name ?? ""}
              dir="rtl"
              className="mt-1 w-full rounded-[0.5rem] border border-border px-3 py-2"
            />
          </label>
          {kind === "product" ? (
            <label className="block text-sm">
              {t("primaryCategory")}
              <select
                name="primaryCategoryId"
                defaultValue={primaryCategoryId}
                className="mt-1 w-full rounded-[0.5rem] border border-border px-3 py-2"
              >
                <option value="">{t("none")}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.translations.find((row) => row.locale === locale)?.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {kind === "product" && primaryCategoryId ? (
            <input type="hidden" name="categoryId" value={primaryCategoryId} />
          ) : null}
          <label className="block text-sm">
            {t("priceDh")}
            <input
              name="priceDh"
              defaultValue={formatDhInput(draftPrice)}
              className="mt-1 w-full rounded-[0.5rem] border border-border px-3 py-2"
            />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" name="orderable" defaultChecked={draftOrderable} />
            {t("availableToOrder")}
          </label>
        </section>

        <details className="rounded-[0.75rem] bg-surface p-4 hairline">
          <summary className="cursor-pointer text-sm font-medium">{t("moreDetails")}</summary>
          <div className="mt-4 space-y-4">
            <LanguageFields frLabel="FR" arLabel="AR" childrenFr={
              <>
                <label className="block text-sm">
                  {t("shortFr")}
                  <textarea name="shortFr" defaultValue={fr?.shortDescription ?? ""} className="mt-1 w-full rounded border border-border px-3 py-2" />
                </label>
                <label className="block text-sm">
                  {t("detailsFr")}
                  <textarea name="detailsFr" defaultValue={fr?.details ?? ""} className="mt-1 w-full rounded border border-border px-3 py-2" />
                </label>
              </>
            } childrenAr={
              <>
                <label className="block text-sm">
                  {t("shortAr")}
                  <textarea name="shortAr" defaultValue={ar?.shortDescription ?? ""} className="mt-1 w-full rounded border border-border px-3 py-2" />
                </label>
                <label className="block text-sm">
                  {t("detailsAr")}
                  <textarea name="detailsAr" defaultValue={ar?.details ?? ""} className="mt-1 w-full rounded border border-border px-3 py-2" />
                </label>
              </>
            } />
            {kind === "product" ? (
              <fieldset className="space-y-2">
                <legend className="text-sm">{t("categoriesLabel")}</legend>
                {categories.map((category) => (
                  <label key={category.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="categoryId"
                      value={category.id}
                      defaultChecked={assigned.has(category.id)}
                    />
                    {category.translations.find((row) => row.locale === locale)?.name}
                  </label>
                ))}
              </fieldset>
            ) : null}
            <input type="hidden" name="textureFr" value={fr?.texture ?? ""} />
            <input type="hidden" name="textureAr" value={ar?.texture ?? ""} />
            <input type="hidden" name="compositionFr" value={fr?.composition ?? ""} />
            <input type="hidden" name="compositionAr" value={ar?.composition ?? ""} />
            <input type="hidden" name="usageFr" value={fr?.usage ?? ""} />
            <input type="hidden" name="usageAr" value={ar?.usage ?? ""} />
            <input type="hidden" name="seoTitleFr" value={fr?.seoTitle ?? ""} />
            <input type="hidden" name="seoTitleAr" value={ar?.seoTitle ?? ""} />
            <input type="hidden" name="seoDescriptionFr" value={fr?.seoDescription ?? ""} />
            <input type="hidden" name="seoDescriptionAr" value={ar?.seoDescription ?? ""} />
            <input type="hidden" name="storyHeadingFr" value={fr?.storyHeading ?? ""} />
            <input type="hidden" name="storyHeadingAr" value={ar?.storyHeading ?? ""} />
            <input type="hidden" name="storyBodyFr" value={fr?.storyBody ?? ""} />
            <input type="hidden" name="storyBodyAr" value={ar?.storyBody ?? ""} />
            <input type="hidden" name="complementsPresent" value="1" />
            {kind === "product"
              ? catalogChoices
                  .filter((row) => row.id !== item.id && row.kind === "product")
                  .map((row) => (
                    <label key={row.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="complementId"
                        value={row.id}
                        defaultChecked={complementIds.has(row.id)}
                      />
                      {row.revisions[0]?.translations.find((itemRow) => itemRow.locale === locale)?.name}
                    </label>
                  ))
              : null}
          </div>
        </details>
      </form>

      <section className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
        <h2 className="text-lg font-medium">{t("photos")}</h2>
        <MediaUploader label={t("upload")} itemId={item.id} locale={locale} />
        <ul className="grid gap-3 sm:grid-cols-2">
          {revision?.media.map((link) => (
            <li key={link.id} className="space-y-2 rounded-[0.75rem] border border-border p-3">
              <Image
                src={link.asset.thumbPath}
                alt={link.altFr}
                width={160}
                height={160}
                className="h-28 w-full object-contain"
              />
              <div className="flex flex-wrap gap-2 text-sm">
                <form action={setCoverAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="linkId" value={link.id} />
                  <button>{link.isCover ? t("cover") : t("setCover")}</button>
                </form>
                <form action={moveMediaAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="linkId" value={link.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button>{t("moveUp")}</button>
                </form>
                <form action={moveMediaAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="linkId" value={link.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button>{t("moveDown")}</button>
                </form>
                <form action={detachMediaAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="linkId" value={link.id} />
                  <button>{t("removePhoto")}</button>
                </form>
              </div>
              <MediaUploader
                label={t("replaceAsset")}
                itemId={item.id}
                locale={locale}
                replaceLinkId={link.id}
              />
            </li>
          ))}
        </ul>
      </section>

      {kind === "product" ? (
        <form
          action={createInlineCategoryAction}
          className="grid gap-2 rounded-[0.75rem] bg-surface p-4 hairline md:grid-cols-3"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="returnItemId" value={item.id} />
          <input name="nameFr" required placeholder={t("categoryNameFr")} className="rounded border border-border px-2 py-2 text-sm" />
          <input name="nameAr" required placeholder={t("categoryNameAr")} dir="rtl" className="rounded border border-border px-2 py-2 text-sm" />
          <button className="text-sm text-brand">{t("createInlineCategory")}</button>
        </form>
      ) : null}

      {kind === "pack" ? (
        <section className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium">{t("recipe")}</h2>
            <PackBuilder
              locale={locale}
              itemId={item.id}
              action={savePackRecipeAction}
              initial={recipe.map((row) => ({
                id: row.stockUnitId,
                quantity: row.quantity,
                isGift: row.isGift,
              }))}
              labels={{
                edit: t("editComposition"),
                search: t("packSearch"),
                quantity: t("quantity"),
                gift: t("gift"),
                cancel: t("cancel"),
                confirm: t("confirm"),
              }}
              choices={catalogChoices.map((choice) => ({
                id: choice.id,
                name:
                  choice.revisions[0]?.translations.find((row) => row.locale === locale)?.name ??
                  choice.sku,
                thumb: choice.revisions[0]?.media[0]?.asset.thumbPath,
                kind: choice.kind,
              }))}
            />
          </div>
          <ul className="space-y-2">
            {recipe.map((row) => {
              const summary = summaries.get(row.stockUnitId);
              return (
                <li key={row.id} className="flex items-center gap-3 text-sm">
                  {summary?.thumb ? (
                    <Image
                      src={summary.thumb}
                      alt=""
                      width={32}
                      height={32}
                      className="size-8 object-contain"
                    />
                  ) : (
                    <Gift className="size-8 text-muted" />
                  )}
                  <span>{summary?.name ?? ""}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <div className="flex flex-wrap gap-3 text-sm">
        {item.lifecycle === "published" ? (
          <form action={unpublishProductAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="itemId" value={item.id} />
            <button className="text-brand">{t("unpublish")}</button>
          </form>
        ) : null}
        {item.lifecycle !== "archived" ? (
          <form action={archiveProductAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="itemId" value={item.id} />
            <button className="text-muted">{t("archive")}</button>
          </form>
        ) : (
          <form action={restoreProductAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="itemId" value={item.id} />
            <button className="text-brand">{t("restore")}</button>
          </form>
        )}
      </div>
    </div>
  );
}
