"use client";

import { useState } from "react";
import {
  Boxes,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Tags,
  Truck,
  Warehouse,
  X,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { adminLogoutAction } from "@/app/[locale]/admin/actions";
import { cn } from "@/lib/cn";

export type AdminNavLabels = {
  dashboard: string;
  orders: string;
  catalogue: string;
  products: string;
  categories: string;
  collections: string;
  packs: string;
  media: string;
  stock: string;
  cod: string;
  boutique: string;
  settings: string;
  viewShop: string;
  workspace: string;
  searchPlaceholder: string;
  searchSubmit: string;
  account: string;
  signOut: string;
  create: string;
  collapseSidebar: string;
  expandSidebar: string;
};

const LINKS = [
  { href: "/admin", key: "dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", key: "orders", icon: ShoppingBag },
  { href: "/admin/catalogue/produits", key: "products", icon: Package },
  { href: "/admin/catalogue/categories", key: "categories", icon: Tags },
  { href: "/admin/catalogue/collections", key: "collections", icon: FolderOpen },
  { href: "/admin/catalogue/coffrets", key: "packs", icon: Boxes },
  { href: "/admin/catalogue/media", key: "media", icon: ImageIcon },
  { href: "/admin/stock", key: "stock", icon: Warehouse },
  { href: "/admin/livraisons", key: "cod", icon: Truck },
  { href: "/admin/boutique", key: "boutique", icon: Store },
  { href: "/admin/settings", key: "settings", icon: Settings },
] as const;

export function AdminShell({
  locale,
  labels,
  children,
  modeLabel,
  roleLabel,
}: {
  locale: string;
  labels: AdminNavLabels;
  children: React.ReactNode;
  modeLabel: string;
  roleLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const otherLocale = locale === "fr" ? "ar" : "fr";

  const nav = (
    <nav className="flex flex-col gap-1 p-3">
      {LINKS.map((link) => {
        const Icon = link.icon;
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-[0.5rem] px-3 text-sm no-underline",
              active
                ? "bg-brand text-surface"
                : "text-espresso hover:bg-ivory",
            )}
          >
            <Icon className="size-[18px]" strokeWidth={1.6} aria-hidden />
            <span className={collapsed ? "md:sr-only" : undefined}>{labels[link.key]}</span>
          </Link>
        );
      })}
      <Link
        href="/"
        className="mt-3 flex min-h-11 items-center gap-3 rounded-[0.5rem] px-3 text-sm text-muted no-underline hover:bg-ivory"
      >
        <FolderOpen className="size-[18px]" strokeWidth={1.6} aria-hidden />
        <span className={collapsed ? "md:sr-only" : undefined}>{labels.viewShop}</span>
      </Link>
    </nav>
  );

  return (
    <div className="min-h-dvh bg-ivory text-espresso">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-surface px-4">
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-[0.5rem] md:hidden"
          aria-label={labels.workspace}
          onClick={() => setOpen(true)}
        >
          <Menu className="size-5" strokeWidth={1.6} />
        </button>
        <Link href="/admin" className="no-underline">
          <Wordmark size="sm" />
        </Link>
        <span className="hidden text-sm text-muted md:inline">{labels.workspace}</span>
        <form action={`/${locale}/admin/recherche`} className="ms-auto hidden min-w-0 flex-1 md:block md:max-w-md">
          <label className="sr-only" htmlFor="admin-search">
            {labels.searchPlaceholder}
          </label>
          <input
            id="admin-search"
            name="q"
            placeholder={labels.searchPlaceholder}
            className="h-10 w-full rounded-[0.5rem] border border-border bg-ivory px-3 text-sm"
          />
        </form>
        <span className="hidden max-w-40 truncate rounded-full bg-ivory px-2 py-1 text-xs text-muted sm:inline">
          {modeLabel}
        </span>
        <Link
          href={pathname}
          locale={otherLocale}
          className="inline-flex min-h-11 items-center px-2 text-sm no-underline"
        >
          {otherLocale.toUpperCase()}
        </Link>
        <form action={adminLogoutAction}>
          <input type="hidden" name="locale" value={locale} />
          <button type="submit" className="text-sm text-muted underline-offset-2 hover:underline">
            {labels.signOut}
          </button>
        </form>
      </header>

      <div
        className={`md:grid ${collapsed ? "md:grid-cols-[64px_minmax(0,1fr)]" : "md:grid-cols-[232px_minmax(0,1fr)]"}`}
      >
        <aside className="hidden min-h-[calc(100dvh-4rem)] border-e border-border bg-surface md:block">
          <button
            type="button"
            className="m-3 min-h-11 rounded-[0.5rem] px-3 text-sm hairline"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? labels.expandSidebar : labels.collapseSidebar}
          </button>
          {nav}
        </aside>
        <div className="min-w-0 px-4 py-6 md:px-8">{children}</div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-espresso/30"
            aria-label={labels.signOut}
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 start-0 w-72 bg-surface shadow-[var(--shadow-lift)]">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <span className="text-sm">{roleLabel}</span>
              <button type="button" className="size-11" onClick={() => setOpen(false)}>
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
