import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

function Block({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-[var(--radius-md)] bg-blush/45", className)}
      aria-hidden
    />
  );
}

/** Brand-token skeleton for route transitions — no spinner chrome. */
export function RouteLoadingSkeleton({
  variant = "page",
}: {
  variant?: "page" | "detail" | "grid";
}) {
  if (variant === "detail") {
    return (
      <div className="bg-canvas pb-20" role="status" aria-live="polite">
        <span className="sr-only">Loading</span>
        <Container className="pb-12 pt-5 md:pt-6">
          <Block className="mb-6 h-4 w-56 md:mb-8" />
          <div
            className="grid items-start gap-5 lg:grid-cols-[minmax(0,24.5rem)_minmax(0,1fr)] lg:gap-12"
            dir="ltr"
          >
            <div className="space-y-3">
              <Block className="mx-auto aspect-square w-full max-w-[18.5rem] rounded-[var(--radius-md)] lg:mx-0 lg:max-w-[24rem]" />
              <div className="flex justify-center gap-2 lg:justify-start">
                <Block className="size-12 rounded-[var(--radius-sm)]" />
                <Block className="size-12 rounded-[var(--radius-sm)]" />
              </div>
            </div>
            <div className="space-y-3">
              <Block className="h-3 w-24" />
              <Block className="h-10 w-4/5" />
              <Block className="h-7 w-24" />
              <Block className="h-4 w-full" />
              <Block className="h-4 w-5/6" />
              <div className="grid grid-cols-[7.25rem_minmax(0,1fr)] gap-2 pt-3">
                <Block className="h-[3.25rem]" />
                <Block className="h-[3.25rem]" />
              </div>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  if (variant === "grid") {
    return (
      <div className="bg-canvas pb-20" role="status" aria-live="polite">
        <span className="sr-only">Loading</span>
        <Container className="space-y-6 py-6 md:space-y-8 md:py-10">
          <div className="space-y-3">
            <Block className="h-3 w-20" />
            <Block className="h-9 w-64 max-w-full" />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Block className="aspect-square w-full" />
                <Block className="h-5 w-2/3" />
                <Block className="h-3 w-1/3" />
              </div>
            ))}
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-canvas" role="status" aria-live="polite">
      <span className="sr-only">Loading</span>
      <Block className="h-[min(70vh,32rem)] w-full rounded-none" />
      <Container className="space-y-8 py-12">
        <Block className="mx-auto h-4 w-64 max-w-full" />
        <div className="grid gap-6 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Block key={i} className="aspect-square w-full" />
          ))}
        </div>
      </Container>
    </div>
  );
}
