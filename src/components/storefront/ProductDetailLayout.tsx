import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

type ProductDetailLayoutProps = {
  breadcrumbs: ReactNode;
  gallery: ReactNode;
  info: ReactNode;
  after?: ReactNode;
  locale: "fr" | "ar";
  className?: string;
};

export function ProductDetailLayout({
  breadcrumbs,
  gallery,
  info,
  after,
  locale,
  className,
}: ProductDetailLayoutProps) {
  return (
    <div className={cn("bg-canvas pb-24", className)}>
      <Container className="pb-12 pt-3 md:pb-16 md:pt-6">
        <div className="mb-4 md:mb-8">{breadcrumbs}</div>
        <div
          className="grid items-start gap-5 lg:grid-cols-[minmax(0,32.5rem)_minmax(0,35rem)] lg:justify-center lg:gap-12 xl:gap-16"
          dir="ltr"
        >
          <div className="min-w-0">{gallery}</div>
          <div
            className="min-w-0"
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            {info}
          </div>
        </div>
        {after ? (
          <div
            className="mt-12 space-y-12 md:mt-16 md:space-y-16"
            dir={locale === "ar" ? "rtl" : "ltr"}
          >
            {after}
          </div>
        ) : null}
      </Container>
    </div>
  );
}
