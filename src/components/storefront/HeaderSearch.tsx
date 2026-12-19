"use client";

import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

export function HeaderSearch({ className }: { className?: string }) {
  const t = useTranslations("filters");
  const tNav = useTranslations("nav");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const q = String(data.get("q") ?? "").trim();
    setOpen(false);
    router.push(q ? `/boutique?q=${encodeURIComponent(q)}` : "/boutique");
  }

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center text-espresso transition-colors hover:text-brand"
        aria-label={t("searchLabel")}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <X className="size-5" strokeWidth={1.6} aria-hidden />
        ) : (
          <Search className="size-5" strokeWidth={1.6} aria-hidden />
        )}
      </button>
      {open ? (
        <form
          id={panelId}
          onSubmit={onSubmit}
          className="absolute start-0 top-[calc(100%+0.5rem)] z-50 flex w-[min(18rem,calc(100vw-2rem))] items-center gap-2 border border-border bg-surface p-2 shadow-[var(--shadow-soft)] md:start-auto md:end-0"
        >
          <input
            ref={inputRef}
            name="q"
            type="search"
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchLabel")}
            className="min-h-10 min-w-0 flex-1 bg-transparent px-2 text-sm text-espresso outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-10 items-center px-3 text-sm font-medium text-brand"
          >
            {tNav("searchSubmit")}
          </button>
        </form>
      ) : null}
    </div>
  );
}
