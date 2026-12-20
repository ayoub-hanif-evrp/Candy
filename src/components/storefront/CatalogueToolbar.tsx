"use client";

import { useId, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

export type CatalogueFilterType = string;

type CatalogueToolbarProps = {
  type: CatalogueFilterType;
  query: string;
  resultCount: number;
  filters?: { id: string; label: string }[];
  className?: string;
};

const DEFAULT_FILTERS = ["all", "packs"];

function SearchDraft({
  query,
  type,
  onSubmit,
  pending,
}: {
  query: string;
  type: CatalogueFilterType;
  onSubmit: (nextType: CatalogueFilterType, nextQuery: string) => void;
  pending: boolean;
}) {
  const t = useTranslations("filters");
  const formId = useId();
  const [draftQuery, setDraftQuery] = useState(query);

  return (
    <form
      id={formId}
      className="flex flex-row items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(type, draftQuery);
      }}
      role="search"
    >
      <div className="min-w-0 flex-1 space-y-2">
        <label htmlFor={`${formId}-q`} className="sr-only">
          {t("searchLabel")}
        </label>
        <input
          id={`${formId}-q`}
          name="q"
          type="search"
          value={draftQuery}
          onChange={(event) => setDraftQuery(event.target.value)}
          placeholder={t("searchPlaceholder")}
          className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border bg-surface px-3 text-sm text-espresso placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="min-h-11 rounded-[var(--radius-sm)] bg-brand px-5 text-sm font-medium text-surface hover:bg-brand-deep disabled:opacity-60"
          disabled={pending}
        >
          {t("searchSubmit")}
        </button>
        {query || type !== "all" ? (
          <button
            type="button"
            className="min-h-11 rounded-[var(--radius-sm)] px-4 text-sm font-medium text-brand hairline hover:bg-blush/40"
            onClick={() => onSubmit("all", "")}
          >
            {t("reset")}
          </button>
        ) : null}
      </div>
    </form>
  );
}

export function CatalogueToolbar({
  type,
  query,
  resultCount,
  filters,
  className,
}: CatalogueToolbarProps) {
  const filterOptions =
    filters ??
    DEFAULT_FILTERS.map((id) => ({
      id,
      label: id,
    }));
  const visibleFilters = filterOptions.slice(0, 6);
  const overflowFilters = filterOptions.slice(6);
  const t = useTranslations("filters");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  function pushParams(nextType: CatalogueFilterType, nextQuery: string) {
    const params = new URLSearchParams();
    if (nextType !== "all") params.set("type", nextType);
    const trimmed = nextQuery.trim();
    if (trimmed) params.set("q", trimmed);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname);
    });
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={t("groupLabel")}
      >
        {visibleFilters.map((filter) => {
          const selected = type === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={selected}
              className={cn(
                "min-h-10 shrink-0 rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:min-h-11 md:px-4",
                selected
                  ? "bg-brand text-surface"
                  : "bg-surface text-espresso hairline hover:bg-blush/40",
              )}
              onClick={() => pushParams(filter.id, query)}
            >
              {filters ? filter.label : t(filter.id)}
            </button>
          );
        })}
        {overflowFilters.length > 0 ? (
          <details className="relative">
            <summary className="min-h-10 cursor-pointer list-none rounded-[var(--radius-sm)] bg-surface px-3 text-sm font-medium hairline md:min-h-11 md:px-4">
              {t("more")}
            </summary>
            <div className="absolute z-20 mt-2 flex min-w-48 flex-col gap-1 rounded-[var(--radius-md)] bg-surface p-2 shadow-[var(--shadow-soft)]">
              {overflowFilters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={type === filter.id}
                  className="min-h-10 rounded-[var(--radius-sm)] px-3 text-start text-sm hover:bg-blush/40"
                  onClick={() => pushParams(filter.id, query)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </details>
        ) : null}
      </div>

      <SearchDraft
        key={`${type}:${query}`}
        query={query}
        type={type}
        onSubmit={pushParams}
        pending={pending}
      />

      <p className="text-xs text-muted md:text-sm" aria-live="polite">
        {t("resultCount", { count: resultCount })}
      </p>
    </div>
  );
}
