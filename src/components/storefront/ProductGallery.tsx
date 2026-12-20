"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent,
  type WheelEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Minus, Plus, X, ZoomIn } from "lucide-react";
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

type PinchState = {
  distance: number;
  scale: number;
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
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null,
  );
  const pinchRef = useRef<PinchState | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  const items = media.length > 0 ? media : [];
  const current = items[index] ?? items[0];
  const multi = items.length > 1;
  const dir = locale === "ar" ? "rtl" : "ltr";

  const go = useCallback(
    (next: number, focusThumb = false) => {
      if (!items.length) return;
      const resolved = ((next % items.length) + items.length) % items.length;
      setIndex(resolved);
      setZoom(1);
      setPan({ x: 0, y: 0 });
      if (focusThumb) {
        queueMicrotask(() => {
          const thumb = thumbRefs.current[resolved];
          thumb?.focus();
          thumb?.scrollIntoView({
            inline: "center",
            block: "nearest",
            behavior: reduceMotion ? "auto" : "smooth",
          });
        });
      }
    },
    [items.length, reduceMotion],
  );

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    queueMicrotask(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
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
        setIndex((current) => (current + 1) % Math.max(items.length, 1));
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex(
          (current) =>
            (current - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1),
        );
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        setZoom((value) => Math.min(3, value + 0.25));
      }
      if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        setZoom((value) => Math.max(1, value - 0.25));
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
      } else {
        trigger?.focus();
      }
    };
  }, [lightboxOpen, closeLightbox, items.length]);

  function onThumbKey(event: ReactKeyboardEvent<HTMLButtonElement>, i: number) {
    if (!multi) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      go(i + 1, true);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      go(i - 1, true);
    }
  }

  function onTouchStart(event: TouchEvent) {
    if (event.touches.length === 2 && lightboxOpen) {
      const [a, b] = [event.touches[0], event.touches[1]];
      if (!a || !b) return;
      pinchRef.current = {
        distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
        scale: zoom,
      };
      return;
    }
    const touch = event.changedTouches[0];
    touchStart.current = touch
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }

  function onTouchMove(event: TouchEvent) {
    if (!lightboxOpen || event.touches.length !== 2 || !pinchRef.current) return;
    const [a, b] = [event.touches[0], event.touches[1]];
    if (!a || !b) return;
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const next = pinchRef.current.scale * (distance / pinchRef.current.distance);
    setZoom(Math.min(3, Math.max(1, next)));
  }

  function onTouchEnd(event: TouchEvent) {
    pinchRef.current = null;
    if (touchStart.current == null || !multi) {
      touchStart.current = null;
      return;
    }
    const touch = event.changedTouches[0];
    if (!touch) {
      touchStart.current = null;
      return;
    }
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dy) > Math.abs(dx)) return;
    if (Math.abs(dx) > 40) go(dx < 0 ? index + 1 : index - 1);
  }

  function onWheel(event: WheelEvent<HTMLDivElement>) {
    if (!lightboxOpen) return;
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.15 : 0.15;
    setZoom((value) => Math.min(3, Math.max(1, value + delta)));
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (zoom <= 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragRef.current || zoom <= 1) return;
    setPan({
      x: dragRef.current.panX + (event.clientX - dragRef.current.x),
      y: dragRef.current.panY + (event.clientY - dragRef.current.y),
    });
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  if (!current) {
    return (
      <div
        className={cn(
          "flex aspect-square items-center justify-center rounded-[var(--radius-md)] bg-ivory text-sm text-muted",
          className,
        )}
      >
        {title}
      </div>
    );
  }

  const alt = current.alt[locale] || title;

  const lightbox =
    lightboxOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-espresso/85 p-3 md:p-6"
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
              dir={dir}
              className="relative flex h-[min(96dvh,100%)] w-full max-w-6xl flex-col gap-3 bg-canvas p-3 md:p-5"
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

              <div
                className="relative min-h-0 flex-1 overflow-hidden bg-ivory"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onWheel={onWheel}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                <div
                  className={cn(
                    "absolute inset-0",
                    reduceMotion ? "" : "transition-transform duration-150",
                  )}
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  }}
                >
                  <Image
                    src={current.src}
                    alt={alt}
                    fill
                    sizes="100vw"
                    className="object-contain object-center"
                    style={{
                      objectPosition: `${Math.round((current?.focalX ?? 0.5) * 100)}% ${Math.round((current?.focalY ?? 0.5) * 100)}%`,
                    }}
                    draggable={false}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
                    onClick={() => setZoom((value) => Math.max(1, value - 0.25))}
                    disabled={zoom <= 1}
                    aria-label={t("zoomOut")}
                  >
                    <Minus className="size-4" strokeWidth={1.6} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="inline-flex size-11 items-center justify-center text-espresso hover:text-brand disabled:opacity-40"
                    onClick={() => setZoom((value) => Math.min(3, value + 0.25))}
                    disabled={zoom >= 3}
                    aria-label={t("zoomIn")}
                  >
                    <Plus className="size-4" strokeWidth={1.6} aria-hidden />
                  </button>
                </div>
                {multi ? (
                  <div className="flex flex-1 items-center justify-between gap-3">
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-brand"
                      onClick={() => go(index - 1)}
                    >
                      <ChevronLeft
                        className="size-4 rtl:rotate-180"
                        strokeWidth={1.6}
                        aria-hidden
                      />
                      {t("previous")}
                    </button>
                    <p className="text-sm text-muted">
                      {t("counter", {
                        current: index + 1,
                        total: items.length,
                      })}
                    </p>
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium text-brand"
                      onClick={() => go(index + 1)}
                    >
                      {t("next")}
                      <ChevronRight
                        className="size-4 rtl:rotate-180"
                        strokeWidth={1.6}
                        aria-hidden
                      />
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-muted">
                    {t("counter", { current: 1, total: 1 })}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className={cn("space-y-3", className)} dir={dir}>
      <div
        className="relative"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button
          ref={triggerRef}
          type="button"
          data-testid="gallery-image"
          className="group relative mx-auto block aspect-square w-full max-w-[min(100%,20rem)] overflow-hidden rounded-[var(--radius-md)] bg-canvas text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus sm:max-w-[min(100%,24rem)] lg:max-w-[min(100%,32.5rem)]"
          onClick={() => setLightboxOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={lightboxOpen}
          aria-labelledby={labelId}
        >
          <span id={labelId} className="sr-only">
            {t("openLightbox", { title })}
          </span>
          <Image
            src={current.src}
            alt={alt}
            fill
            priority
            sizes="(max-width: 639px) 320px, (max-width: 1023px) 384px, 520px"
            className="object-contain object-center"
            style={{
              objectPosition: `${Math.round((current?.focalX ?? 0.5) * 100)}% ${Math.round((current?.focalY ?? 0.5) * 100)}%`,
            }}
          />
          <span
            data-testid="gallery-zoom"
            className="pointer-events-none absolute bottom-3 end-3 inline-flex size-11 items-center justify-center rounded-full bg-surface/85 text-espresso shadow-[0_1px_4px_rgb(47_32_30_/_0.12)]"
            aria-hidden
          >
            <ZoomIn className="size-4" strokeWidth={1.6} />
          </span>
        </button>
      </div>

      {multi ? (
        <div
          role="listbox"
          aria-label={t("thumbsLabel")}
          className="flex justify-center gap-2.5 overflow-x-auto px-0.5 pb-1 pt-0.5 lg:justify-start"
        >
          {items.map((item, i) => {
            const selected = i === index;
            return (
              <button
                key={`${item.thumbSrc}-${i}`}
                ref={(node) => {
                  thumbRefs.current[i] = node;
                }}
                type="button"
                role="option"
                aria-selected={selected}
                aria-label={t("thumbSelect", { index: i + 1 })}
                className={cn(
                  "relative size-12 shrink-0 rounded-[var(--radius-sm)] bg-canvas p-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:size-[4.25rem]",
                  selected ? "ring-2 ring-brand" : "opacity-80 hover:opacity-100",
                )}
                onClick={() => go(i)}
                onKeyDown={(event) => onThumbKey(event, i)}
              >
                <span className="relative block size-full overflow-hidden rounded-[calc(var(--radius-sm)-1px)]">
                  <Image
                    src={item.thumbSrc}
                    alt=""
                    fill
                    sizes="76px"
                    className="object-contain"
                  />
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {lightbox}
    </div>
  );
}
