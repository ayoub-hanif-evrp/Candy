import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type EditorialSplitProps = {
  content: ReactNode;
  media: ReactNode;
  className?: string;
  reverse?: boolean;
};

export function EditorialSplit({
  content,
  media,
  className,
  reverse = false,
}: EditorialSplitProps) {
  return (
    <div
      className={cn(
        "grid min-w-0 items-center gap-10 lg:grid-cols-2 lg:gap-16",
        className,
      )}
    >
      <div className={cn("min-w-0", reverse && "lg:order-2")}>{content}</div>
      <div className={cn("min-w-0", reverse && "lg:order-1")}>{media}</div>
    </div>
  );
}
