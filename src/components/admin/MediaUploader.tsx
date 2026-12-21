"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  attachMediaAction,
  replaceDraftPhotoAction,
} from "@/app/[locale]/admin/catalog-actions";

type FailedUpload = {
  file: File;
  error: string;
};

export function MediaUploader({
  label,
  itemId,
  locale,
  replaceLinkId,
}: {
  label: string;
  itemId?: string;
  locale: string;
  replaceLinkId?: string;
}) {
  const router = useRouter();
  const t = useTranslations("admin");
  const [progress, setProgress] = useState<string | null>(null);
  const [failed, setFailed] = useState<FailedUpload[]>([]);

  async function uploadOne(file: File) {
    const body = new FormData();
    body.set("file", file);
    const response = await fetch("/api/admin/media", { method: "POST", body });
    const data = (await response.json()) as {
      ok: boolean;
      error?: string;
      asset?: { id: string };
    };
    if (!data.ok || !data.asset) {
      return data.error ?? "upload_failed";
    }
    if (itemId && replaceLinkId) {
      const replace = new FormData();
      replace.set("locale", locale);
      replace.set("itemId", itemId);
      replace.set("linkId", replaceLinkId);
      replace.set("assetId", data.asset.id);
      await replaceDraftPhotoAction(replace);
    } else if (itemId) {
      const attach = new FormData();
      attach.set("locale", locale);
      attach.set("itemId", itemId);
      attach.set("assetId", data.asset.id);
      await attachMediaAction(attach);
    }
    return null;
  }

  async function upload(files: File[]) {
    if (!files.length) return;
    const nextFailed: FailedUpload[] = [];
    const selected = replaceLinkId ? files.slice(0, 1) : files;
    for (const file of selected) {
      setProgress(file.name);
      const error = await uploadOne(file);
      if (error) nextFailed.push({ file, error });
    }
    setFailed(nextFailed);
    setProgress(null);
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <label className="inline-flex min-h-11 cursor-pointer items-center rounded-[0.75rem] bg-brand px-4 text-sm text-surface">
        {label}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={!replaceLinkId}
          className="sr-only"
          onChange={(event) => upload(Array.from(event.target.files ?? []))}
        />
      </label>
      {progress ? (
        <p className="text-sm text-muted">
          {t("uploadProgress")}: {progress}
        </p>
      ) : null}
      {failed.map((item) => (
        <div key={`${item.file.name}-${item.file.size}`} className="flex flex-wrap items-center gap-2 text-sm">
          <p className="text-error">
            {item.file.name}: {item.error}
          </p>
          <button
            type="button"
            className="text-brand"
            onClick={() => upload([item.file])}
          >
            {t("retry")}
          </button>
        </div>
      ))}
    </div>
  );
}
