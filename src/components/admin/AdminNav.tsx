import { Link } from "@/i18n/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { adminLogoutAction } from "@/app/[locale]/admin/actions";

const links = [
  { href: "/admin", labelKey: "dashboard" as const },
  { href: "/admin/orders", labelKey: "orders" as const },
  { href: "/admin/stock", labelKey: "stock" as const },
  { href: "/admin/catalogue", labelKey: "catalogue" as const },
  { href: "/admin/settings", labelKey: "settings" as const },
];

export function AdminNav({
  locale,
  labels,
  signOutLabel,
}: {
  locale: string;
  labels: Record<(typeof links)[number]["labelKey"], string>;
  signOutLabel: string;
}) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="no-underline">
            <Wordmark size="sm" />
          </Link>
          <span className="text-xs uppercase tracking-[0.14em] text-muted">
            ops
          </span>
        </div>
        <nav className="flex flex-wrap gap-3 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-espresso no-underline hover:text-brand"
            >
              {labels[link.labelKey]}
            </Link>
          ))}
        </nav>
        <form action={adminLogoutAction}>
          <input type="hidden" name="locale" value={locale} />
          <button
            type="submit"
            className="text-sm text-muted underline-offset-2 hover:underline"
          >
            {signOutLabel}
          </button>
        </form>
      </div>
    </header>
  );
}
