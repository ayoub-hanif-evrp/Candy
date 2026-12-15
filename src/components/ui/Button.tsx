import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "text" | "icon";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
  children: ReactNode;
  asChild?: boolean;
};

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-surface hover:bg-brand-deep disabled:bg-brand/40 shadow-[var(--shadow-soft)]",
  secondary:
    "bg-surface text-brand hairline hover:border-brand hover:bg-blush/40 disabled:opacity-50",
  text: "bg-transparent text-brand underline-offset-4 hover:underline disabled:opacity-50 px-2",
  icon: "bg-surface text-espresso hairline hover:bg-blush/50 disabled:opacity-50 size-11 p-0 inline-flex items-center justify-center",
};

export const buttonClassName = (
  variant: ButtonVariant = "primary",
  className?: string,
) =>
  cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] px-5 text-sm font-medium transition-colors duration-200",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus",
    "disabled:cursor-not-allowed",
    variants[variant],
    className,
  );

export function Button({
  variant = "primary",
  loading = false,
  className,
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName(variant, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <span className="sr-only">…</span> : null}
      {children}
    </button>
  );
}
