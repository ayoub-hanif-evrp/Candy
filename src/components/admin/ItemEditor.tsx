import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { loadAdminItem, packPossibleCount, visibleMediaWhere } from "@/lib/catalog/admin-queries";
import { formatDhInput } from "@/lib/money-parse";
import { availableOf } from "@/lib/commerce/inventory";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { Link } from "@/i18n/navigation";
import {
  archiveProductAction,
  attachMediaAction,
  createInlineCategoryAction,
  detachMediaAction,
  moveMediaAction,
  publishProductAction,
  removePackComponentAction,
  restoreProductAction,
  movePackComponentAction,
  savePackRecipeAction,
  saveProductDraftAction,
  setCoverAction,
  setHoverAction,
  unpublishProductAction,
  updateMediaMetaAction,
} from "@/app/[locale]/admin/catalog-actions";
import { stockAdjustAction } from "@/app/[locale]/admin/actions";
import { notFound } from "next/navigation";
import { UnsavedGuard } from "@/components/admin/UnsavedGuard";
import { PackBuilder } from "@/components/admin/PackBuilder";

const TABS = ["info", "photos", "price", "presentation"] as const;

export async function ItemEditor({
  locale,
  itemId,
  tab,
  kind,
  error,
  saved,
}: {
  locale: string;
  itemId: string;
  tab: string;
  kind: "product" | "pack";
  error?: string;
  saved?: string;
}) {
  const t = await getTranslations("admin");
  const data = await loadAdminItem(itemId);
  if (!data || data.item.kind !== kind) notFound();
  const { item, revision, commercial, stock } = data;
  const fr = revision?.translations.find((row) => row.locale === "fr");
  const ar = revision?.translations.find((row) => row.locale === "ar");
  const categories = await prisma.category.findMany({
    where: { lifecycle: { not: "archived" } },
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });
  const library = await prisma.mediaAsset.findMany({
    where: visibleMediaWhere,
    orderBy: { createdAt: "desc" },
    take: 24,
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
  const choiceName = (id: string) => {
    const found = catalogChoices.find((row) => row.id === id);
    return (
      found?.revisions[0]?.translations.find((row) => row.locale === locale)?.name ?? id
    );
  };
  const currentTab = TABS.includes(tab as (typeof TABS)[number]) ? tab : "info";
  const base =
    kind === "pack"
      ? `/admin/catalogue/coffrets/${item.id}`
      : `/admin/catalogue/produits/${item.id}`;

  const checklist = [
    { ok: Boolean(fr?.name), label: t("checkNameFr") },
    { ok: Boolean(ar?.name), label: t("checkNameAr") },
    { ok: Boolean(revision?.slug), label: t("checkSlug") },
    { ok: kind === "pack" || item.categories.length > 0, label: t("checkCategory") },
    { ok: Boolean(revision?.media.length), label: t("checkCover") },
    {
      ok: !(item.draftOrderable ?? commercial?.orderable) ||
        (item.draftPriceMinor ?? commercial?.priceMinor) != null,
      label: t("checkPrice"),
    },
  ];

  const stockUnits = kind === "pack" ? await prisma.stockUnit.findMany() : [];
  const stockMap = new Map(stockUnits.map((unit) => [unit.id, unit]));
  const recipe = revision?.components ?? [];
  const possible = packPossibleCount(recipe, stockMap);

  const draftPrice = item.draftPriceMinor ?? commercial?.priceMinor ?? null;
  const draftOrderable = item.draftOrderable ?? commercial?.orderable ?? false;

  return (
    <div className="space-y-6">
      <UnsavedGuard formId="item-draft" message={t("unsaved")} />
      {error === "conflict" ? (
        <p className="rounded-[0.5rem] bg-surface px-4 py-3 text-sm text-error hairline">
          {t("conflict")}
        </p>
      ) : error ? (
        <p className="rounded-[0.5rem] bg-surface px-4 py-3 text-sm text-error hairline">
          {t("validation")}
        </p>
      ) : null}
      {saved ? (
        <p className="rounded-[0.5rem] bg-surface px-4 py-3 text-sm hairline">{t("saved")}</p>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{t(item.lifecycle)}</p>
          <h1 className="font-display text-3xl">
            {(locale === "ar" ? ar?.name : fr?.name) || fr?.name || item.sku}
          </h1>
        </div>
        <div className="sticky top-16 z-20 flex flex-wrap gap-2 bg-ivory py-2">
          <button
            form="item-draft"
            className="min-h-11 rounded-[0.5rem] bg-surface px-4 text-sm hairline"
          >
            {t("saveDraft")}
          </button>
          <Link
            href={`${base}/apercu`}
            className="inline-flex min-h-11 items-center rounded-[0.5rem] px-4 text-sm no-underline hairline"
          >
            {t("preview")}
          </Link>
          <form action={publishProductAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="itemId" value={item.id} />
            <input type="hidden" name="version" value={item.version} />
            <input type="hidden" name="kind" value={kind} />
            <button className="min-h-11 rounded-[0.5rem] bg-brand px-4 text-sm text-surface">
              {t("publish")}
            </button>
          </form>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["info", t("tabInfo")],
            ["photos", t("tabPhotos")],
            ["price", t("tabPrice")],
            ["presentation", t("tabPresentation")],
          ] as const
        ).map(([id, label]) => (
          <Link
            key={id}
            href={`${base}?tab=${id}`}
            className={`inline-flex min-h-11 items-center rounded-[0.5rem] px-3 text-sm no-underline ${
              currentTab === id ? "bg-brand text-surface" : "bg-surface hairline"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <form id="item-draft" action={saveProductDraftAction} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="itemId" value={item.id} />
          <input type="hidden" name="version" value={item.version} />
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="tab" value={currentTab} />

          {currentTab === "info" ? (
            <div className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
              <label className="block text-sm">
                {t("sku")}
                <input
                  name="sku"
                  defaultValue={item.sku}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("slug")}
                <input
                  name="slug"
                  defaultValue={revision?.slug ?? item.slug}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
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
                  <label className="block text-sm">
                    {t("primaryCategory")}
                    <select
                      name="primaryCategoryId"
                      defaultValue={
                        item.categories.find((row) => row.isPrimary)?.categoryId ?? ""
                      }
                      className="mt-1 w-full rounded border border-border px-3 py-2"
                    >
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.translations.find((row) => row.locale === locale)?.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </fieldset>
              ) : null}
              <label className="block text-sm">
                {t("nameFr")}
                <input
                  name="nameFr"
                  defaultValue={fr?.name ?? ""}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("nameAr")}
                <input
                  name="nameAr"
                  defaultValue={ar?.name ?? ""}
                  dir="rtl"
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("shortFr")}
                <textarea
                  name="shortFr"
                  defaultValue={fr?.shortDescription ?? ""}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("shortAr")}
                <textarea
                  name="shortAr"
                  defaultValue={ar?.shortDescription ?? ""}
                  dir="rtl"
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("detailsFr")}
                <textarea
                  name="detailsFr"
                  defaultValue={fr?.details ?? ""}
                  rows={4}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("detailsAr")}
                <textarea
                  name="detailsAr"
                  defaultValue={ar?.details ?? ""}
                  dir="rtl"
                  rows={4}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <details>
                <summary className="cursor-pointer text-sm">{t("tabPresentation")}</summary>
                <div className="mt-3 grid gap-3">
                  <input name="textureFr" defaultValue={fr?.texture ?? ""} placeholder={t("textureFr")} className="rounded border border-border px-3 py-2 text-sm" />
                  <input name="textureAr" defaultValue={ar?.texture ?? ""} placeholder={t("textureAr")} className="rounded border border-border px-3 py-2 text-sm" />
                  <input name="compositionFr" defaultValue={fr?.composition ?? ""} placeholder={t("compositionFr")} className="rounded border border-border px-3 py-2 text-sm" />
                  <input name="compositionAr" defaultValue={ar?.composition ?? ""} placeholder={t("compositionAr")} className="rounded border border-border px-3 py-2 text-sm" />
                  <input name="usageFr" defaultValue={fr?.usage ?? ""} placeholder={t("usageFr")} className="rounded border border-border px-3 py-2 text-sm" />
                  <input name="usageAr" defaultValue={ar?.usage ?? ""} placeholder={t("usageAr")} className="rounded border border-border px-3 py-2 text-sm" />
                </div>
              </details>
            </div>
          ) : (
            <>
              <input type="hidden" name="sku" value={item.sku} />
              <input type="hidden" name="slug" value={revision?.slug ?? item.slug} />
              <input type="hidden" name="nameFr" value={fr?.name ?? ""} />
              <input type="hidden" name="nameAr" value={ar?.name ?? ""} />
              <input type="hidden" name="shortFr" value={fr?.shortDescription ?? ""} />
              <input type="hidden" name="shortAr" value={ar?.shortDescription ?? ""} />
              <input type="hidden" name="detailsFr" value={fr?.details ?? ""} />
              <input type="hidden" name="detailsAr" value={ar?.details ?? ""} />
              <input type="hidden" name="textureFr" value={fr?.texture ?? ""} />
              <input type="hidden" name="textureAr" value={ar?.texture ?? ""} />
              <input type="hidden" name="compositionFr" value={fr?.composition ?? ""} />
              <input type="hidden" name="compositionAr" value={ar?.composition ?? ""} />
              <input type="hidden" name="usageFr" value={fr?.usage ?? ""} />
              <input type="hidden" name="usageAr" value={ar?.usage ?? ""} />
              {item.categories.map((row) => (
                <input key={row.categoryId} type="hidden" name="categoryId" value={row.categoryId} />
              ))}
              <input
                type="hidden"
                name="primaryCategoryId"
                value={item.categories.find((row) => row.isPrimary)?.categoryId ?? ""}
              />
            </>
          )}

          {currentTab === "price" ? (
            <div className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
              <label className="block text-sm">
                {t("priceDh")}
                <input
                  name="priceDh"
                  defaultValue={formatDhInput(draftPrice)}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="orderable"
                  defaultChecked={draftOrderable}
                />
                {t("orderable")}
              </label>
              {stock ? (
                <p className="text-sm tabular-nums">
                  {t("available")} {availableOf(stock.onHand, stock.reserved)} · {t("reserved")}{" "}
                  {stock.reserved} · {t("onHand")} {stock.onHand}
                </p>
              ) : null}
            </div>
          ) : (
            <>
              <input
                type="hidden"
                name="priceDh"
                value={formatDhInput(draftPrice)}
              />
              {draftOrderable ? <input type="hidden" name="orderable" value="on" /> : null}
            </>
          )}

          {currentTab === "presentation" ? (
            <div className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="featured" defaultChecked={item.featured} />
                {t("featuredProducts")}
              </label>
              <label className="block text-sm">
                {t("seoTitle")} FR
                <input
                  name="seoTitleFr"
                  defaultValue={fr?.seoTitle ?? ""}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("seoTitle")} AR
                <input
                  name="seoTitleAr"
                  defaultValue={ar?.seoTitle ?? ""}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("seoDescription")} FR
                <input
                  name="seoDescriptionFr"
                  defaultValue={fr?.seoDescription ?? ""}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("seoDescription")} AR
                <input
                  name="seoDescriptionAr"
                  defaultValue={ar?.seoDescription ?? ""}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("storyHeadingFr")}
                <input
                  name="storyHeadingFr"
                  defaultValue={fr?.storyHeading ?? ""}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <label className="block text-sm">
                {t("storyHeadingAr")}
                <input
                  name="storyHeadingAr"
                  defaultValue={ar?.storyHeading ?? ""}
                  className="mt-1 w-full rounded border border-border px-3 py-2"
                />
              </label>
              <input type="hidden" name="storyBodyFr" value={fr?.storyBody ?? ""} />
              <input type="hidden" name="storyBodyAr" value={ar?.storyBody ?? ""} />
              <input type="hidden" name="complementsPresent" value="1" />
              <fieldset className="space-y-2">
                <legend className="text-sm">{t("complements")}</legend>
                {catalogChoices
                  .filter((row) => row.id !== item.id && row.kind === "product")
                  .map((row) => (
                    <label key={row.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="complementId"
                        value={row.id}
                        defaultChecked={complementIds.has(row.id)}
                      />
                      {choiceName(row.id)}
                    </label>
                  ))}
              </fieldset>
              <p className="text-sm text-muted">
                /{locale}/{kind === "pack" ? "coffrets" : "produits"}/{item.slug}
              </p>
            </div>
          ) : (
            <>
              {item.featured ? <input type="hidden" name="featured" value="on" /> : null}
              <input type="hidden" name="seoTitleFr" value={fr?.seoTitle ?? ""} />
              <input type="hidden" name="seoTitleAr" value={ar?.seoTitle ?? ""} />
              <input type="hidden" name="seoDescriptionFr" value={fr?.seoDescription ?? ""} />
              <input type="hidden" name="seoDescriptionAr" value={ar?.seoDescription ?? ""} />
              <input type="hidden" name="storyHeadingFr" value={fr?.storyHeading ?? ""} />
              <input type="hidden" name="storyHeadingAr" value={ar?.storyHeading ?? ""} />
              <input type="hidden" name="storyBodyFr" value={fr?.storyBody ?? ""} />
              <input type="hidden" name="storyBodyAr" value={ar?.storyBody ?? ""} />
              <input type="hidden" name="complementsPresent" value="1" />
              {item.complementsFrom.map((row) => (
                <input
                  key={row.complementId}
                  type="hidden"
                  name="complementId"
                  value={row.complementId}
                />
              ))}
            </>
          )}
        </form>

        <aside className="space-y-3 rounded-[0.75rem] bg-surface p-4 hairline">
          <h2 className="text-sm font-medium">{t("checklist")}</h2>
          <ul className="space-y-2 text-sm">
            {checklist.map((row) => (
              <li key={row.label} className={row.ok ? "text-success" : "text-error"}>
                {row.label}
              </li>
            ))}
          </ul>
          {item.lifecycle === "published" ? (
            <form action={unpublishProductAction}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="itemId" value={item.id} />
              <button className="text-sm text-brand">{t("unpublish")}</button>
            </form>
          ) : null}
          {item.lifecycle !== "archived" ? (
            <form action={archiveProductAction}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="itemId" value={item.id} />
              <button className="text-sm text-muted">{t("archive")}</button>
            </form>
          ) : (
            <form action={restoreProductAction}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="itemId" value={item.id} />
              <button className="text-sm text-brand">{t("restore")}</button>
            </form>
          )}
        </aside>
      </div>

      {currentTab === "info" && kind === "product" ? (
        <form
          action={createInlineCategoryAction}
          className="grid gap-2 rounded-[0.75rem] bg-surface p-4 hairline md:grid-cols-3"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="returnItemId" value={item.id} />
          <input
            name="nameFr"
            required
            placeholder={t("categoryNameFr")}
            className="rounded border border-border px-2 py-1 text-sm"
          />
          <input
            name="nameAr"
            required
            placeholder={t("categoryNameAr")}
            className="rounded border border-border px-2 py-1 text-sm"
          />
          <button className="text-sm text-brand">{t("createInlineCategory")}</button>
        </form>
      ) : null}

      {currentTab === "photos" ? (
        <section className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
          <MediaUploader label={t("upload")} itemId={item.id} locale={locale} />
          <ul className="grid gap-4 md:grid-cols-2">
            {revision?.media.map((link) => (
              <li key={link.id} className="space-y-2 rounded-[0.5rem] border border-border p-3">
                <Image
                  src={link.asset.thumbPath}
                  alt={link.altFr}
                  width={160}
                  height={160}
                  className="h-32 w-full object-contain"
                />
                <div className="grid grid-cols-2 gap-2">
                  <figure className="space-y-1">
                    <figcaption className="text-xs text-muted">{t("cardCrop")}</figcaption>
                    <div className="relative aspect-square overflow-hidden rounded-[0.5rem] bg-canvas">
                      <Image
                        src={link.asset.thumbPath}
                        alt=""
                        fill
                        sizes="160px"
                        className="object-cover"
                        style={{
                          objectPosition: `${Math.round(link.focalX * 100)}% ${Math.round(link.focalY * 100)}%`,
                        }}
                      />
                    </div>
                  </figure>
                  <figure className="space-y-1">
                    <figcaption className="text-xs text-muted">{t("detailCrop")}</figcaption>
                    <div className="relative aspect-square overflow-hidden rounded-[0.5rem] bg-canvas">
                      <Image
                        src={link.asset.publicPath}
                        alt=""
                        fill
                        sizes="160px"
                        className="object-contain"
                        style={{
                          objectPosition: `${Math.round(link.focalX * 100)}% ${Math.round(link.focalY * 100)}%`,
                        }}
                      />
                    </div>
                  </figure>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  <form action={setCoverAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="itemId" value={item.id} />
                    <input type="hidden" name="linkId" value={link.id} />
                    <button className={link.isCover ? "text-brand" : ""}>{t("cover")}</button>
                  </form>
                  <form action={setHoverAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="itemId" value={item.id} />
                    <input type="hidden" name="linkId" value={link.id} />
                    <button>{t("hover")}</button>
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
                    <button>{t("detach")}</button>
                  </form>
                </div>
                <form action={updateMediaMetaAction} className="grid gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="linkId" value={link.id} />
                  <label className="block text-xs text-muted">
                    {t("galleryRole")}
                    <select
                      name="role"
                      defaultValue={link.role}
                      className="mt-1 w-full rounded border border-border px-2 py-1 text-sm text-espresso"
                    >
                      {[
                        "primary",
                        "alternate",
                        "contents",
                        "detail",
                        "contextual",
                        "closed",
                        "open",
                        "top",
                        "unboxed",
                        "editorial",
                      ].map((role) => (
                        <option key={role} value={role}>
                          {t(`roles.${role}`)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <input
                    name="altFr"
                    defaultValue={link.altFr}
                    placeholder={t("altFr")}
                    className="rounded border border-border px-2 py-1 text-sm"
                  />
                  <input
                    name="altAr"
                    defaultValue={link.altAr}
                    placeholder={t("altAr")}
                    className="rounded border border-border px-2 py-1 text-sm"
                  />
                  <input
                    name="focalX"
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    defaultValue={link.focalX}
                    aria-label={t("focalX")}
                    className="rounded border border-border px-2 py-1 text-sm"
                  />
                  <input
                    name="focalY"
                    type="number"
                    min={0}
                    max={1}
                    step={0.05}
                    defaultValue={link.focalY}
                    aria-label={t("focalY")}
                    className="rounded border border-border px-2 py-1 text-sm"
                  />
                  <button className="text-sm text-brand">{t("save")}</button>
                </form>
              </li>
            ))}
          </ul>
          <div>
            <p className="mb-2 text-sm">{t("chooseLibrary")}</p>
            <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
              {library.map((asset) => (
                <form key={asset.id} action={attachMediaAction}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="assetId" value={asset.id} />
                  <button className="block w-full">
                    <Image
                      src={asset.thumbPath}
                      alt=""
                      width={72}
                      height={72}
                      className="h-16 w-full object-contain"
                    />
                  </button>
                </form>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {currentTab === "price" && stock ? (
        <form action={stockAdjustAction} className="flex flex-wrap gap-2 rounded-[0.75rem] bg-surface p-4 hairline">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="stockUnitId" value={stock.id} />
          <input
            name="delta"
            type="number"
            required
            placeholder={t("openingStock")}
            className="w-28 rounded border border-border px-2 py-2 text-sm"
          />
          <select name="reason" className="rounded border border-border px-2 py-2 text-sm">
            <option value="inbound">{t("inbound")}</option>
            <option value="correction">{t("correction")}</option>
            <option value="loss">{t("loss")}</option>
          </select>
          <input
            name="note"
            placeholder={t("note")}
            className="rounded border border-border px-2 py-2 text-sm"
          />
          <button className="rounded bg-brand px-3 py-2 text-sm text-surface">{t("apply")}</button>
        </form>
      ) : null}

      {kind === "pack" ? (
        <section className="space-y-4 rounded-[0.75rem] bg-surface p-4 hairline">
          <h2 className="text-lg font-medium">{t("recipe")}</h2>
          <p className="text-sm">
            {t("pieces")}: {recipe.reduce((sum, row) => sum + row.quantity, 0)} · {t("boxesPossible")}:{" "}
            {possible.boxes}
            {possible.limiting ? ` · ${t("limitingItem")}: ${choiceName(possible.limiting)}` : ""}
          </p>
          <ul className="space-y-2">
            {recipe.map((row) => {
              const choice = catalogChoices.find((itemChoice) => itemChoice.id === row.stockUnitId);
              const thumb = choice?.revisions[0]?.media[0]?.asset.thumbPath;
              return (
                <li key={row.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-3">
                    {thumb ? (
                      <Image
                        src={thumb}
                        alt=""
                        width={40}
                        height={40}
                        className="size-10 object-contain"
                      />
                    ) : null}
                    {choiceName(row.stockUnitId)} × {row.quantity}
                    {row.isGift ? ` · ${t("gift")}` : ""}
                  </span>
                  <span className="flex gap-2">
                    <form action={movePackComponentAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="itemId" value={item.id} />
                      <input type="hidden" name="componentId" value={row.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button>{t("moveUp")}</button>
                    </form>
                    <form action={movePackComponentAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="itemId" value={item.id} />
                      <input type="hidden" name="componentId" value={row.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button>{t("moveDown")}</button>
                    </form>
                    <form action={removePackComponentAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="itemId" value={item.id} />
                      <input type="hidden" name="componentId" value={row.id} />
                      <button>{t("detach")}</button>
                    </form>
                  </span>
                </li>
              );
            })}
          </ul>
          <PackBuilder
            locale={locale}
            itemId={item.id}
            action={savePackRecipeAction}
            labels={{
              search: t("packSearch"),
              quantity: t("quantity"),
              gift: t("gift"),
              add: t("addComponent"),
            }}
            choices={catalogChoices.map((choice) => ({
              id: choice.id,
              name:
                choice.revisions[0]?.translations.find((row) => row.locale === locale)?.name ??
                choice.sku,
              sku: choice.sku,
              thumb: choice.revisions[0]?.media[0]?.asset.thumbPath,
              kind: choice.kind,
            }))}
          />
        </section>
      ) : null}
    </div>
  );
}
