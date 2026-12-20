import { setRequestLocale } from "next-intl/server";
import { requireAdmin } from "@/lib/admin/authz";
import { ItemEditor } from "@/components/admin/ItemEditor";

export default async function AdminProductEditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ tab?: string; error?: string; saved?: string }>;
}) {
  const { locale, id } = await params;
  const { tab, error, saved } = await searchParams;
  setRequestLocale(locale);
  await requireAdmin(locale);
  return (
    <ItemEditor
      locale={locale}
      itemId={id}
      tab={tab ?? "info"}
      kind="product"
      error={error}
      saved={saved}
    />
  );
}
