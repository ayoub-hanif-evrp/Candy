"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Container } from "@/components/ui/Container";
import { Link, usePathname } from "@/i18n/navigation";
import { useCart } from "@/components/cart/CartProvider";

export function SiteHeader() {
  const t = useTranslations("nav");
  const tCart = useTranslations("cart");
  const tAnnounce = useTranslations("announcement");
  const locale = useLocale();
  const pathname = usePathname();
  const { count, hydrated } = useCart();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const routeKey = `${locale}:${pathname}`;
  const [lastRoute, setLastRoute] = useState(routeKey);
  if (lastRoute !== routeKey) {
    setLastRoute(routeKey);
    if (open) setOpen(false);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (panelRef.current && !panelRef.current.contains(target)) {
        const toggle = document.querySelector('[aria-controls="' + menuId + '"]');
        if (toggle && toggle.contains(target)) return;
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, menuId]);

  const otherLocale = locale === "fr" ? "ar" : "fr";
  const isAdmin = pathname.startsWith("/admin");
  const isCheckout = pathname.startsWith("/commande");

  if (isAdmin || isCheckout) {
    return null;
  }

  const links = [
    { href: "/coffrets", label: t("boxes") },
    { href: "/collections/hammam", label: t("hammam") },
    { href: "/collections/cheveux", label: t("hair") },
    { href: "/boutique", label: t("products") },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-canvas/80 backdrop-blur-xl">
      <div className="bg-brand text-center text-[0.65rem] font-medium uppercase tracking-[0.2em] text-surface/95">
        <Container className="flex min-h-8 items-center justify-center py-1.5">
          {tAnnounce("cod")}
        </Container>
      </div>
      <Container className="flex min-h-14 items-center justify-between gap-4 py-2 md:min-h-[4.25rem]">
        <div className="flex items-center gap-3">
          <IconButton
            label={open ? t("closeMenu") : t("openMenu")}
            className="md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              {open ? "×" : "☰"}
            </span>
          </IconButton>
          <Link href="/" className="no-underline" aria-label="candy. home">
            <Wordmark size="md" />
          </Link>
        </div>

        <nav className="hidden items-center gap-7 md:flex" aria-label={t("menu")}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-espresso no-underline hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/panier"
            className="relative inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium text-espresso no-underline hairline bg-surface hover:bg-blush/40"
            aria-label={tCart("bagAria", { count: hydrated ? count : 0 })}
          >
            {tCart("bag")}
            {hydrated && count > 0 ? (
              <span className="ms-2 inline-flex min-w-5 items-center justify-center rounded-sm bg-brand px-1.5 text-xs text-surface">
                {count}
              </span>
            ) : null}
          </Link>
          <Link
            href={pathname}
            locale={otherLocale}
            className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium text-espresso no-underline hairline bg-surface hover:bg-blush/40"
            aria-label={t("switchLocale")}
          >
            {otherLocale === "fr" ? t("localeFr") : t("localeAr")}
          </Link>
        </div>
      </Container>

      <div
        id={menuId}
        ref={panelRef}
        hidden={!open}
        className="border-t border-border bg-surface md:hidden"
      >
        <Container className="flex flex-col gap-1 py-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-11 px-1 py-3 text-base text-espresso no-underline"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/panier"
            className="min-h-11 px-1 py-3 text-base text-espresso no-underline"
            onClick={() => setOpen(false)}
          >
            {tCart("bag")}
            {hydrated && count > 0 ? ` (${count})` : ""}
          </Link>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            {t("closeMenu")}
          </Button>
        </Container>
      </div>
    </header>
  );
}
