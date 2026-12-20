"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Banknote, Menu, MessageCircle, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { HeaderSearch } from "@/components/storefront/HeaderSearch";
import { Container } from "@/components/ui/Container";
import { Link, usePathname } from "@/i18n/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { whatsappHref } from "@/config/site";
import { cn } from "@/lib/cn";

export function SiteHeader({
  navLinks,
}: {
  navLinks?: { href: string; label: string }[];
}) {
  const t = useTranslations("nav");
  const tCart = useTranslations("cart");
  const tAnnounce = useTranslations("announcement");
  const tContact = useTranslations("contact");
  const locale = useLocale();
  const pathname = usePathname();
  const { count, hydrated } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const routeKey = `${locale}:${pathname}`;
  const [lastRoute, setLastRoute] = useState(routeKey);
  if (lastRoute !== routeKey) {
    setLastRoute(routeKey);
    if (open) setOpen(false);
  }

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  const links =
    navLinks && navLinks.length > 0
      ? navLinks
      : [
          { href: "/coffrets", label: t("boxes") },
          { href: "/boutique", label: t("shop") },
        ];

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-md">
      <div
        className={cn(
          "overflow-hidden bg-brand text-surface transition-[max-height,opacity] duration-200",
          scrolled ? "max-h-0 opacity-0" : "max-h-[1.875rem] opacity-100",
        )}
      >
        <Container className="flex h-[1.875rem] items-center justify-center gap-2 text-[0.75rem] font-medium">
          <Banknote className="size-3.5" strokeWidth={1.6} aria-hidden />
          <span>{tAnnounce("cod")}</span>
        </Container>
      </div>

      <div className="border-b border-border/80">
        <Container className="grid h-[3.875rem] grid-cols-[1fr_auto_1fr] items-center gap-3 md:h-[4.75rem]">
          <div className="flex items-center gap-1 md:gap-5">
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center text-espresso md:hidden"
              aria-label={open ? t("closeMenu") : t("openMenu")}
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <X className="size-5" strokeWidth={1.6} aria-hidden />
              ) : (
                <Menu className="size-5" strokeWidth={1.6} aria-hidden />
              )}
            </button>
            <div className="md:hidden">
              <HeaderSearch />
            </div>
            <nav
              className="hidden items-center gap-5 md:flex lg:gap-6"
              aria-label={t("menu")}
            >
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-[0.92rem] text-espresso no-underline transition-colors hover:text-brand"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link
            href="/"
            className="justify-self-center no-underline"
            aria-label={locale === "ar" ? "كاندي" : "candy. home"}
          >
            <BrandLogo variant="wordmark" size="lg" priority />
          </Link>

          <div className="flex items-center justify-end gap-0.5">
            <div className="hidden md:block">
              <HeaderSearch />
            </div>
            <Link
              href={pathname}
              locale={otherLocale}
              className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-espresso no-underline hover:text-brand"
              aria-label={t("switchLocale")}
            >
              {otherLocale === "fr" ? t("localeFr") : t("localeAr")}
            </Link>
            <Link
              href="/panier"
              className="relative inline-flex size-11 items-center justify-center rounded-full bg-brand no-underline shadow-[var(--shadow-soft)] transition hover:bg-brand-deep md:size-12"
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
                  className="size-7 object-contain md:size-8"
                  aria-hidden
                />
                {hydrated && count > 0 ? (
                  <span className="candy-badge-live absolute -end-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-antique-gold px-1 text-[0.65rem] font-semibold text-espresso">
                    {count}
                  </span>
                ) : null}
              </span>
            </Link>
          </div>
        </Container>
      </div>

      <div
        id={menuId}
        ref={panelRef}
        hidden={!open}
        className="border-b border-border bg-canvas md:hidden"
      >
        <Container className="flex flex-col py-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-12 px-1 py-3 text-base text-espresso no-underline"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={whatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 px-1 py-3 text-base text-espresso no-underline"
          >
            <MessageCircle className="size-4" strokeWidth={1.6} aria-hidden />
            {tContact("whatsappShort")}
          </a>
        </Container>
      </div>
    </header>
  );
}
