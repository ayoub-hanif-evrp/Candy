import type { ReactNode } from "react";

/**
 * Root layout is intentionally minimal. Locale layout owns html/body attrs.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
