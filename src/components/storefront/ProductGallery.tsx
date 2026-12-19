"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent,
} from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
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
  const touchStartX = useRef<number | null>(null);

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

  function onThumbKey(event: ReactKeyboardEvent<HTMLButtonElement>, i: number) {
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

  function onTouchStart(event: TouchEvent) {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: TouchEvent) {
    if (touchStartX.current == null || !multi) return;
    const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(delta) > 40) go(delta < 0 ? index + 1 : index - 1);
    touchStartX.current = null;
  }

  if (!current) {
    return (
      <div
        className={cn(
          "flex aspect-square items-center justify-center bg-ivory text-sm text-muted",
          className,
        )}
      >
        {title}
      </div>
    );
  }

  const alt = current.alt[locale] || title;

  return (
    <div className={cn("space-y-2 md:space-y-3", className)}>
      <div
        className="relative"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button
          ref={triggerRef}
          type="button"
          className="group relative block w-full overflow-hidden bg-canvas text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus"
          onClick={() => setLightboxOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={lightboxOpen}
          aria-labelledby={labelId}
        >
          <span id={labelId} className="sr-only">
            {t("openLightbox", { title })}
          </span>
          <div className="relative mx-auto aspect-square w-full max-w-[16.5rem] sm:max-w-[18.5rem] lg:max-w-none">
            <Image
              src={current.src}
              alt={alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-contain object-center"
            />
          </div>
        </button>
        <button
          type="button"
          className="absolute bottom-3 end-3 inline-flex size-10 items-center justify-center bg-surface/90 text-espresso"
          onClick={() => setLightboxOpen(true)}
          aria-label={t("openLightbox", { title })}
        >
          <ZoomIn className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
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
                  "relative size-16 shrink-0 overflow-hidden bg-canvas focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  selected
                    ? "ring-1 ring-brand"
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
                  className="object-contain"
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
            className="relative flex max-h-[min(92vh,56rem)] w-full max-w-4xl flex-col gap-4 bg-canvas p-4 md:p-6"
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
                className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand"
                onClick={closeLightbox}
                aria-label={t("closeLightbox")}
              >
                <X className="size-5" strokeWidth={1.6} aria-hidden />
              </button>
            </div>

            <div className="relative mx-auto aspect-square w-full max-w-xl bg-canvas">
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
                  className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-medium text-brand"
                  onClick={() => go(index - 1)}
                >
                  <ChevronLeft className="size-4 rtl:rotate-180" strokeWidth={1.6} aria-hidden />
                  {t("previous")}
                </button>
                <p className="text-sm text-muted">
                  {t("counter", { current: index + 1, total: items.length })}
                </p>
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-medium text-brand"
                  onClick={() => go(index + 1)}
                >
                  {t("next")}
                  <ChevronRight className="size-4 rtl:rotate-180" strokeWidth={1.6} aria-hidden />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
