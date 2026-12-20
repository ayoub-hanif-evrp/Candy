import { setRequestLocale, getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { prisma } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { listAdminItems } from "@/lib/catalog/admin-queries";
import type { AppLocale } from "@/i18n/routing";

export default async function AdminSearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale: localeParam } = await params;
  const { q } = await searchParams;
  setRequestLocale(localeParam);
  await requireAdmin(localeParam);
  const locale = localeParam as AppLocale;
  const t = await getTranslations("admin");
  const query = (q ?? "").trim();

  const [orders, products, packs] = query
    ? await Promise.all([
        prisma.order.findMany({
          where: {
            OR: [
              { publicRef: { contains: query } },
              { phoneE164: { contains: query.replace(/\s/g, "") } },
              { customerName: { contains: query } },
            ],
          },
          orderBy: { createdAt: "desc" },
          take: 20,
        }),
        listAdminItems({ kind: "product", q: query, status: "all", page: 1, pageSize: 20 }),
        listAdminItems({ kind: "pack", q: query, status: "all", page: 1, pageSize: 20 }),
      ])
    : [[], { rows: [], total: 0, page: 1, pageSize: 20 }, { rows: [], total: 0, page: 1, pageSize: 20 }];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">{t("searchResults")}</h1>
      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={query}
          placeholder={t("searchPlaceholder")}
          className="min-h-11 flex-1 rounded-[0.5rem] border border-border bg-surface px-3 text-sm"
        />
        <button className="min-h-11 rounded-[0.5rem] bg-brand px-4 text-sm text-surface">
          {t("searchSubmit")}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">{t("orders")}</h2>
        <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/admin/orders/${order.id}`}
                className="block px-4 py-3 text-sm no-underline hover:bg-ivory"
              >
                {order.publicRef} · {order.customerName}
              </Link>
            </li>
          ))}
          {orders.length === 0 ? (
            <li className="px-4 py-4 text-sm text-muted">{t("emptyOrders")}</li>
          ) : null}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">{t("products")}</h2>
        <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
          {products.rows.map((row) => {
            const name =
              row.revision?.translations.find((item) => item.locale === locale)?.name ??
              row.item.sku;
            return (
              <li key={row.item.id}>
                <Link
                  href={`/admin/catalogue/produits/${row.item.id}`}
                  className="block px-4 py-3 text-sm no-underline hover:bg-ivory"
                >
                  {name} · {row.item.sku}
                </Link>
              </li>
            );
          })}
          {products.rows.length === 0 ? (
            <li className="px-4 py-4 text-sm text-muted">{t("emptyProducts")}</li>
          ) : null}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">{t("packs")}</h2>
        <ul className="divide-y divide-border rounded-[0.75rem] bg-surface hairline">
          {packs.rows.map((row) => {
            const name =
              row.revision?.translations.find((item) => item.locale === locale)?.name ??
              row.item.sku;
            return (
              <li key={row.item.id}>
                <Link
                  href={`/admin/catalogue/coffrets/${row.item.id}`}
                  className="block px-4 py-3 text-sm no-underline hover:bg-ivory"
                >
                  {name} · {row.item.sku}
                </Link>
              </li>
            );
          })}
          {packs.rows.length === 0 ? (
            <li className="px-4 py-4 text-sm text-muted">{t("emptyPacks")}</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
