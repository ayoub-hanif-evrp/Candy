import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "start" | "center";
  className?: string;
  action?: ReactNode;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
  className,
  action,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
          {eyebrow}
        </p>
      ) : null}
      <div
        className={cn(
          "flex flex-wrap items-end justify-between gap-4",
          align === "center" && "justify-center",
        )}
      >
        <h2 className="font-display text-3xl text-espresso md:text-4xl text-balance">
          {title}
        </h2>
        {action}
      </div>
      {description ? (
        <p className="max-w-2xl text-base text-muted text-pretty">{description}</p>
      ) : null}
    </div>
  );
}
