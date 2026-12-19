import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "start" | "center";
  className?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
  className,
  action,
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <div
        className={cn(
          "flex flex-wrap items-end justify-between gap-4",
          align === "center" && "justify-center",
        )}
      >
        <Heading
          className={cn(
            "text-espresso text-balance",
            Heading === "h1" ? "heading-page" : "heading-section",
          )}
        >
          {title}
        </Heading>
        {action}
      </div>
      {description ? (
        <p className="max-w-2xl text-[0.98rem] text-muted text-pretty">
          {description}
        </p>
      ) : null}
    </div>
  );
}
