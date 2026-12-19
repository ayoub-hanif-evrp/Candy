"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { BrandMark } from "@/components/brand/BrandMark";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Container } from "@/components/ui/Container";
import { Link, usePathname } from "@/i18n/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { cn } from "@/lib/cn";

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
    <header className="sticky top-0 z-40 border-b border-border/40 bg-canvas/90 backdrop-blur-xl">
      <div className="bg-brand text-center text-[0.65rem] font-medium uppercase tracking-[0.2em] text-surface/95">
        <Container className="flex min-h-8 items-center justify-center py-1.5">
          {tAnnounce("cod")}
        </Container>
      </div>
      <Container className="flex min-h-16 items-center gap-3 py-2.5 md:min-h-[4.5rem] md:gap-6">
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <IconButton
            label={open ? t("closeMenu") : t("openMenu")}
            className="md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden />
            )}
          </IconButton>
          <Link
            href="/"
            className="min-w-0 no-underline"
            aria-label={locale === "ar" ? "كاندي" : "candy. home"}
          >
            <BrandMark logoSize="lg" priority />
          </Link>
        </div>

        <nav
          className="hidden flex-1 items-center justify-center gap-5 lg:gap-7 md:flex"
          aria-label={t("menu")}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-espresso no-underline transition hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-2">
          <Link
            href="/panier"
            className="relative inline-flex size-12 items-center justify-center rounded-full bg-brand no-underline shadow-[var(--shadow-soft)] transition hover:bg-brand-deep hover:scale-[1.05]"
            aria-label={tCart("bagAria", { count: hydrated ? count : 0 })}
          >
            <span
              key={hydrated ? count : "bag"}
              className={cn(
                "relative inline-flex items-center justify-center",
                hydrated && count > 0 && "candy-bag-live",
              )}
            >
              <Image
                src="/brand/panier-icon.png"
                alt=""
                width={40}
                height={40}
                className="size-8 object-contain drop-shadow-sm"
                aria-hidden
              />
              {hydrated && count > 0 ? (
                <span className="candy-badge-live absolute -end-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-antique-gold px-1 text-[0.65rem] font-semibold text-espresso">
                  {count}
                </span>
              ) : null}
            </span>
          </Link>
          <Link
            href={pathname}
            locale={otherLocale}
            className="inline-flex min-h-12 items-center rounded-[var(--radius-md)] px-3 text-sm font-medium text-espresso no-underline hairline bg-surface hover:bg-blush/40"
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
            className="inline-flex min-h-11 items-center gap-3 px-1 py-3 text-base text-espresso no-underline"
            onClick={() => setOpen(false)}
            aria-label={tCart("bagAria", { count: hydrated ? count : 0 })}
          >
            <Image
              src="/brand/panier-icon.png"
              alt=""
              width={32}
              height={32}
              className="size-8 object-contain"
              aria-hidden
            />
            {hydrated && count > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-antique-gold px-1.5 text-[0.7rem] font-semibold text-espresso">
                {count}
              </span>
            ) : null}
          </Link>
          <Button variant="secondary" onClick={() => setOpen(false)}>
            {t("closeMenu")}
          </Button>
        </Container>
      </div>
    </header>
  );
}
