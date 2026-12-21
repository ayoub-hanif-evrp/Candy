"use client";

import { useState } from "react";

export function CategoryDialog({
  trigger,
  title,
  action,
  locale,
  id,
  nameFr,
  nameAr,
  labels,
  variant = "primary",
}: {
  trigger: string;
  title: string;
  action: (formData: FormData) => void | Promise<void>;
  locale: string;
  id?: string;
  nameFr?: string;
  nameAr?: string;
  labels: { nameFr: string; nameAr: string; save: string; cancel: string };
  variant?: "primary" | "quiet";
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={
          variant === "quiet"
            ? "flex min-h-11 w-full items-center px-3 text-start text-sm"
            : "min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface"
        }
        onClick={() => setOpen(true)}
      >
        {trigger}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/30 md:items-center">
          <form
            action={action}
            className="w-full max-w-md space-y-4 rounded-t-[1rem] bg-surface p-5 md:rounded-[1rem]"
          >
            <h2 className="font-display text-2xl">{title}</h2>
            <input type="hidden" name="locale" value={locale} />
            {id ? <input type="hidden" name="id" value={id} /> : null}
            <label className="block text-sm">
              {labels.nameFr}
              <input
                name="nameFr"
                required
                defaultValue={nameFr}
                className="mt-1 w-full rounded border border-border px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              {labels.nameAr}
              <input
                name="nameAr"
                required
                defaultValue={nameAr}
                dir="rtl"
                className="mt-1 w-full rounded border border-border px-3 py-2"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="min-h-11 rounded-[0.75rem] px-4 text-sm hairline"
                onClick={() => setOpen(false)}
              >
                {labels.cancel}
              </button>
              <button className="min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface">
                {labels.save}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
