"use client";

import { useState } from "react";
import {
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Tags,
  Truck,
  X,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { adminLogoutAction } from "@/app/[locale]/admin/actions";
import { cn } from "@/lib/cn";

export type AdminNavLabels = {
  dashboard: string;
  orders: string;
  deliveries: string;
  products: string;
  packs: string;
  categories: string;
  workspace: string;
  account: string;
  signOut: string;
  openShop: string;
  openMenu: string;
  closeMenu: string;
};

const LINKS = [
  { href: "/admin", key: "dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", key: "orders", icon: ShoppingBag },
  { href: "/admin/livraisons", key: "deliveries", icon: Truck },
  { href: "/admin/catalogue/produits", key: "products", icon: Package },
  { href: "/admin/catalogue/coffrets", key: "packs", icon: Boxes },
  { href: "/admin/catalogue/categories", key: "categories", icon: Tags },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  if (href === "/admin/catalogue/categories") {
    return (
      pathname.startsWith("/admin/catalogue/categories") ||
      pathname.startsWith("/admin/catalogue/collections")
    );
  }
  return pathname.startsWith(href);
}

export function AdminShell({
  locale,
  labels,
  children,
  modeLabel,
  roleLabel,
  testMode,
}: {
  locale: string;
  labels: AdminNavLabels;
  children: React.ReactNode;
  modeLabel: string;
  roleLabel: string;
  testMode: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const otherLocale = locale === "fr" ? "ar" : "fr";
  const current = LINKS.find((link) => isActive(pathname, link.href));
  const pageContext = current ? labels[current.key] : labels.workspace;

  const nav = (
    <nav className="flex flex-col gap-1 p-3">
      {LINKS.map((link) => {
        const Icon = link.icon;
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-[0.75rem] px-3 text-sm no-underline",
              active ? "bg-brand text-surface" : "text-espresso hover:bg-ivory",
            )}
          >
            <Icon className="size-[18px]" strokeWidth={1.6} aria-hidden />
            <span>{labels[link.key]}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-ivory text-espresso">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-surface px-4">
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-[0.5rem] md:hidden"
          aria-label={labels.openMenu}
          onClick={() => setOpen(true)}
        >
          <Menu className="size-5" strokeWidth={1.6} />
        </button>
        <Link href="/admin" className="no-underline">
          <Wordmark size="sm" />
        </Link>
        <span className="hidden min-w-0 truncate text-sm text-muted md:inline">
          {pageContext}
        </span>
        <div className="ms-auto flex items-center gap-2">
          {testMode ? (
            <span className="rounded-full bg-ivory px-2 py-1 text-[11px] text-muted">
              <span className="sm:hidden">Test</span>
              <span className="hidden sm:inline">{modeLabel}</span>
            </span>
          ) : null}
          <a
            href={`/${locale}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex size-11 items-center justify-center rounded-[0.5rem] text-muted hover:text-brand"
            aria-label={labels.openShop}
          >
            <ExternalLink className="size-4" strokeWidth={1.6} />
          </a>
          <Link
            href={pathname}
            locale={otherLocale}
            className="inline-flex min-h-11 items-center px-2 text-sm no-underline"
          >
            {otherLocale.toUpperCase()}
          </Link>
          <span className="hidden text-sm text-muted sm:inline">{roleLabel}</span>
          <form action={adminLogoutAction}>
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              aria-label={labels.signOut}
              className="inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-sm text-muted underline-offset-2 hover:underline"
            >
              <LogOut className="size-4 sm:hidden" strokeWidth={1.6} aria-hidden />
              <span className="hidden sm:inline">{labels.signOut}</span>
            </button>
          </form>
        </div>
      </header>

      <div className="md:grid md:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="hidden min-h-[calc(100dvh-4rem)] border-e border-border bg-surface md:block">
          {nav}
        </aside>
        <div className="min-w-0 px-4 py-6 md:px-8">{children}</div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-espresso/30"
            aria-label={labels.closeMenu}
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 start-0 w-72 bg-surface shadow-[var(--shadow-lift)]">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <span className="text-sm">{labels.account}</span>
              <button
                type="button"
                className="size-11"
                aria-label={labels.closeMenu}
                onClick={() => setOpen(false)}
              >
                <X className="size-5" />
              </button>
            </div>
            {nav}
          </div>
        </div>
      ) : null}
    </div>
  );
}
