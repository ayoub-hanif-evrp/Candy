import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-4 rounded-[var(--radius-md)] border border-dashed border-border bg-surface px-6 py-10",
        className,
      )}
    >
      <h3 className="font-display text-2xl text-espresso">{title}</h3>
      <p className="max-w-md text-muted text-pretty">{description}</p>
      {action}
    </div>
  );
}
