import { cn } from "@/lib/cn";

type BrandEmblemProps = {
  className?: string;
  title?: string;
};

/**
 * Simplified geometric emblem inspired by the approved simpler circular
 * Moroccan emblem direction. Illustrative only — not the final logo art.
 */
export function BrandEmblem({
  className,
  title = "Emblème provisoire candy.",
}: BrandEmblemProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label={title}
      className={cn("text-brand", className)}
    >
      <title>{title}</title>
      <circle
        cx="60"
        cy="60"
        r="56"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="60"
        cy="60"
        r="48"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.55"
      />
      <path
        d="M60 22 C48 34 42 46 42 58 C42 72 50 82 60 90 C70 82 78 72 78 58 C78 46 72 34 60 22 Z"
        fill="currentColor"
        opacity="0.12"
      />
      <path
        d="M60 28 C50 40 46 50 46 58 C46 68 52 76 60 82 C68 76 74 68 74 58 C74 50 70 40 60 28 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M36 52 C44 44 52 40 60 40 C68 40 76 44 84 52"
        fill="none"
        stroke="#C9AA70"
        strokeWidth="1"
      />
      <path
        d="M40 70 C48 78 54 82 60 84 C66 82 72 78 80 70"
        fill="none"
        stroke="#C9AA70"
        strokeWidth="1"
      />
      <circle cx="60" cy="58" r="3.5" fill="#C9AA70" />
    </svg>
  );
}
