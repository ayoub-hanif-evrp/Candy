"use client";

import { useEffect, useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Container } from "@/components/ui/Container";
import { Link, usePathname } from "@/i18n/navigation";

export function SiteHeader() {
  const t = useTranslations("nav");
  const tAnnounce = useTranslations("announcement");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();

  // Remount-friendly close: track route key without setState-in-effect.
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

  const otherLocale = locale === "fr" ? "ar" : "fr";

  const links = [
    { href: "/#preview-collections" as const, label: t("collections") },
    { href: "/#preview-featured" as const, label: t("boxes") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-canvas/90 backdrop-blur-md">
      <div className="bg-brand text-center text-xs font-medium tracking-[0.12em] text-surface">
        <Container className="flex min-h-9 items-center justify-center py-2">
          {tAnnounce("cod")}
        </Container>
      </div>
      <Container className="flex min-h-16 items-center justify-between gap-4 py-3">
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

        <nav className="hidden items-center gap-8 md:flex" aria-label={t("menu")}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-espresso no-underline hover:text-brand"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <p className="hidden text-xs text-muted lg:block">{t("previewNote")}</p>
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
        hidden={!open}
        className="border-t border-border bg-surface md:hidden"
      >
        <Container className="flex flex-col gap-2 py-4">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="min-h-11 px-1 py-3 text-base text-espresso no-underline"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <Button variant="secondary" onClick={() => setOpen(false)}>
            {t("closeMenu")}
          </Button>
        </Container>
      </div>
    </header>
  );
}
