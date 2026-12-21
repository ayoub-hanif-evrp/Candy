"use client";

import { useEffect, useState } from "react";
import { MoreHorizontal, Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";

export function CatalogSearch({
  initialQuery,
  placeholder,
  archivedLabel,
  showArchived,
}: {
  initialQuery: string;
  placeholder: string;
  archivedLabel: string;
  showArchived: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [menu, setMenu] = useState(false);

  function nextHref(archived: boolean, nextQuery = query) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    else params.delete("q");
    if (archived) params.set("status", "archived");
    else params.delete("status");
    const next = params.toString();
    return next ? `${pathname}?${next}` : pathname;
  }

  useEffect(() => {
    const href = nextHref(showArchived);
    const current = searchParams.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname;
    if (href === current) return;
    const timer = setTimeout(() => {
      router.replace(href);
    }, 220);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, pathname, router, showArchived, searchParams]);

  return (
    <div className="flex items-center gap-2">
      <label className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-[0.75rem] border border-border bg-surface ps-9 pe-10 text-sm"
        />
        {query ? (
          <button
            type="button"
            className="absolute end-1 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center text-muted"
            aria-label="clear"
            onClick={() => setQuery("")}
          >
            <X className="size-4" />
          </button>
        ) : null}
      </label>
      <div className="relative">
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-[0.75rem] bg-surface hairline"
          aria-expanded={menu}
          onClick={() => setMenu((value) => !value)}
        >
          <MoreHorizontal className="size-5" />
        </button>
        {menu ? (
          <div className="absolute end-0 z-20 mt-1 min-w-44 rounded-[0.75rem] bg-surface p-2 text-sm shadow-[var(--shadow-lift)] hairline">
            <button
              type="button"
              className="flex min-h-11 w-full items-center rounded-[0.5rem] px-3 text-start hover:bg-ivory"
              onClick={() => {
                router.replace(nextHref(!showArchived));
                setMenu(false);
              }}
            >
              {archivedLabel}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function RowMenu({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        className="inline-flex size-11 items-center justify-center rounded-[0.5rem] hover:bg-ivory"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <MoreHorizontal className="size-4" />
      </button>
      {open ? (
        <div className="absolute end-0 z-20 mt-1 min-w-44 rounded-[0.75rem] bg-surface p-2 text-sm shadow-[var(--shadow-lift)] hairline">
          {children}
        </div>
      ) : null}
    </div>
  );
}
