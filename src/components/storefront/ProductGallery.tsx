"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { CatalogueMedia } from "@/fixtures/catalogue";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";

type ProductGalleryProps = {
  media: CatalogueMedia[];
  title: string;
  locale: AppLocale;
  className?: string;
};

export function ProductGallery({
  media,
  title,
  locale,
  className,
}: ProductGalleryProps) {
  const t = useTranslations("gallery");
  const labelId = useId();
  const dialogTitleId = useId();
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const items = media.length > 0 ? media : [];
  const current = items[index] ?? items[0];
  const multi = items.length > 1;

  const go = useCallback(
    (next: number) => {
      if (!items.length) return;
      setIndex((next + items.length) % items.length);
    },
    [items.length],
  );

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    queueMicrotask(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(index + 1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(index - 1);
      }
      if (event.key === "Tab" && dialog) {
        const focusable = dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [lightboxOpen, closeLightbox, go, index]);

  function onThumbKey(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    i: number,
  ) {
    if (!multi) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      go(i + 1);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      go(i - 1);
    }
  }

  if (!current) {
    return (
      <div
        className={cn(
          "flex aspect-[5/4] max-h-[18rem] items-center justify-center rounded-[var(--radius-md)] bg-blush/40 text-sm text-muted md:max-h-[24rem]",
          className,
        )}
      >
        {title}
      </div>
    );
  }

  const alt = current.alt[locale] || title;

  return (
    <div className={cn("space-y-4", className)}>
      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          className="group relative block w-full overflow-hidden rounded-[var(--radius-md)] bg-blush/30 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus"
          onClick={() => setLightboxOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={lightboxOpen}
          aria-labelledby={labelId}
        >
          <span id={labelId} className="sr-only">
            {t("openLightbox", { title })}
          </span>
          <div className="relative aspect-[5/4] max-h-[18rem] w-full md:max-h-[24rem] md:aspect-[4/5]">
            <Image
              src={current.src}
              alt={alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-contain object-center transition duration-500 group-hover:scale-[1.01]"
            />
          </div>
        </button>

        {multi ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {items.map((item, i) => (
              <span
                key={`${item.src}-${i}`}
                className={cn(
                  "size-1.5 rounded-full",
                  i === index ? "bg-brand" : "bg-surface/80",
                )}
                aria-hidden
              />
            ))}
          </div>
        ) : null}
      </div>

      {multi ? (
        <div
          role="listbox"
          aria-label={t("thumbsLabel")}
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {items.map((item, i) => {
            const selected = i === index;
            return (
              <button
                key={`${item.thumbSrc}-${i}`}
                type="button"
                role="option"
                aria-selected={selected}
                aria-label={t("thumbSelect", { index: i + 1 })}
                className={cn(
                  "relative size-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  selected
                    ? "ring-2 ring-brand ring-offset-2 ring-offset-canvas"
                    : "opacity-80 hover:opacity-100",
                )}
                onClick={() => setIndex(i)}
                onKeyDown={(event) => onThumbKey(event, i)}
              >
                <Image
                  src={item.thumbSrc}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      {lightboxOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/80 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            className="relative flex max-h-[min(92vh,56rem)] w-full max-w-4xl flex-col gap-4 rounded-[var(--radius-lg)] bg-canvas p-4 shadow-[var(--shadow-lift)] md:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id={dialogTitleId}
                className="font-display text-xl text-espresso md:text-2xl"
              >
                {title}
              </h2>
              <button
                ref={closeRef}
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] text-espresso hairline hover:bg-blush/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                onClick={closeLightbox}
                aria-label={t("closeLightbox")}
              >
                <span aria-hidden className="text-xl leading-none">
                  ×
                </span>
              </button>
            </div>

            <div className="relative mx-auto aspect-[4/5] w-full max-w-xl">
              <Image
                src={current.src}
                alt={alt}
                fill
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-contain"
              />
            </div>

            {multi ? (
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  className="min-h-11 rounded-[var(--radius-sm)] px-4 text-sm font-medium text-brand hairline hover:bg-blush/40"
                  onClick={() => go(index - 1)}
                >
                  {t("previous")}
                </button>
                <p className="text-sm text-muted">
                  {t("counter", { current: index + 1, total: items.length })}
                </p>
                <button
                  type="button"
                  className="min-h-11 rounded-[var(--radius-sm)] px-4 text-sm font-medium text-brand hairline hover:bg-blush/40"
                  onClick={() => go(index + 1)}
                >
                  {t("next")}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
