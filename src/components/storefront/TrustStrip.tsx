import { Banknote, MessageCircle, Truck } from "lucide-react";
import { cn } from "@/lib/cn";

type TrustStripProps = {
  items: string[];
  className?: string;
};

const icons = [Banknote, MessageCircle, Truck] as const;

export function TrustStrip({ items, className }: TrustStripProps) {
  return (
    <ul
      className={cn(
        "grid gap-5 border-y border-border py-6 sm:grid-cols-3 sm:gap-0 sm:py-7",
        className,
      )}
    >
      {items.map((item, index) => {
        const Icon = icons[index % icons.length];
        return (
          <li
            key={item}
            className={cn(
              "flex items-center justify-center gap-3 px-4 text-center sm:px-6",
              index > 0 && "sm:border-s sm:border-border",
            )}
          >
            <Icon
              className="h-4 w-4 shrink-0 text-brand"
              strokeWidth={1.6}
              aria-hidden
            />
            <span className="text-sm text-espresso">{item}</span>
          </li>
        );
      })}
    </ul>
  );
}
