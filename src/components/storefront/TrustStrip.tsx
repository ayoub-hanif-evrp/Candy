import { Banknote, Leaf, MessageCircle } from "lucide-react";
import { cn } from "@/lib/cn";

type TrustStripProps = {
  items: string[];
  className?: string;
};

const icons = [Banknote, MessageCircle, Leaf] as const;

/**
 * Quiet credentials row — icons + Candy honesty only
 * (no fake certifications or invented stats).
 */
export function TrustStrip({ items, className }: TrustStripProps) {
  return (
    <ul
      className={cn(
        "grid gap-8 border-y border-border/70 py-9 sm:grid-cols-3 sm:gap-0 sm:py-10",
        className,
      )}
    >
      {items.map((item, index) => {
        const Icon = icons[index % icons.length];
        return (
          <li
            key={item}
            className={cn(
              "flex flex-col items-center justify-center gap-3 px-4 text-center sm:px-6",
              index > 0 && "sm:border-s sm:border-border/70",
            )}
          >
            <Icon
              className="h-5 w-5 text-brand"
              strokeWidth={1.5}
              aria-hidden
            />
            <span className="max-w-[16rem] text-sm font-medium tracking-wide text-espresso md:text-[0.95rem]">
              {item}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
