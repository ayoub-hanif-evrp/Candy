"use client";

import { usePathname } from "@/i18n/navigation";

/** Hide storefront chrome on admin and simplified checkout flows. */
export function StorefrontChrome({
  children,
  hideOn,
}: {
  children: React.ReactNode;
  hideOn: ("admin" | "checkout")[];
}) {
  const pathname = usePathname();
  const hide =
    (hideOn.includes("admin") && pathname.startsWith("/admin")) ||
    (hideOn.includes("checkout") && pathname.startsWith("/commande"));
  if (hide) return null;
  return <>{children}</>;
}
