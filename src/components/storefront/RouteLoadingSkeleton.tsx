import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

function Block({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[var(--radius-md)] bg-blush/40",
        className,
      )}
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
        <Container className="grid gap-10 py-10 md:grid-cols-2 md:py-14">
          <Block className="aspect-[4/5] w-full" />
          <div className="space-y-4">
            <Block className="h-3 w-24" />
            <Block className="h-10 w-3/4" />
            <Block className="h-4 w-full" />
            <Block className="h-4 w-5/6" />
            <Block className="mt-8 h-12 w-48" />
          </div>
        </Container>
      </div>
    );
  }

  if (variant === "grid") {
    return (
      <div className="bg-canvas pb-20" role="status" aria-live="polite">
        <span className="sr-only">Loading</span>
        <Container className="space-y-10 py-10 md:py-14">
          <div className="space-y-3">
            <Block className="h-3 w-20" />
            <Block className="h-9 w-64 max-w-full" />
            <Block className="h-4 w-80 max-w-full" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Block className="aspect-square w-full" />
                <Block className="h-5 w-2/3" />
                <Block className="h-3 w-full" />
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
            <Block key={i} className="aspect-[3/4] w-full" />
          ))}
        </div>
      </Container>
    </div>
  );
}
