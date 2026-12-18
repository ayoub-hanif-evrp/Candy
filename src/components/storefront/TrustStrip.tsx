import { cn } from "@/lib/cn";

type TrustStripProps = {
  items: string[];
  className?: string;
};

/**
 * Quiet credentials row — SudBio-style spacing, Candy honesty only
 * (no fake certifications or invented stats).
 */
export function TrustStrip({ items, className }: TrustStripProps) {
  return (
    <ul
      className={cn(
        "grid gap-6 border-y border-border py-8 sm:grid-cols-3 sm:gap-0",
        className,
      )}
    >
      {items.map((item, index) => (
        <li
          key={item}
          className={cn(
            "flex items-center justify-center px-4 text-center sm:px-6",
            index > 0 && "sm:border-s sm:border-border",
          )}
        >
          <span className="max-w-[16rem] text-sm font-medium tracking-wide text-espresso md:text-[0.95rem]">
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}
