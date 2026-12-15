import { cn } from "@/lib/cn";

type TrustStripProps = {
  items: string[];
  className?: string;
};

export function TrustStrip({ items, className }: TrustStripProps) {
  return (
    <ul
      className={cn(
        "grid gap-4 border-y border-border py-6 sm:grid-cols-3",
        className,
      )}
    >
      {items.map((item) => (
        <li
          key={item}
          className="flex items-center gap-3 text-sm text-espresso"
        >
          <span
            className="inline-flex size-2 shrink-0 rounded-full bg-brand"
            aria-hidden="true"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
