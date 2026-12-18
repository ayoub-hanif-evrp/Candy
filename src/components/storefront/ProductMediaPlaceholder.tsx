import { cn } from "@/lib/cn";

type Accent = "berry" | "terracotta" | "sage" | "blush" | "sand";

const accents: Record<Accent, string> = {
  berry: "from-[#E8D2C0] via-[#F5D6DD]/70 to-[#F8F3E9]",
  terracotta: "from-[#E7C4AE] via-[#D8B89A]/50 to-[#F8F3E9]",
  sage: "from-[#D5DCCF] via-[#E8D9C8]/60 to-[#F8F3E9]",
  blush: "from-[#F5D6DD] via-[#FFFDF8] to-[#E8D9C8]",
  sand: "from-[#E8D9C8] via-[#F8F3E9] to-[#F5D6DD]/40",
};

const lidTone: Record<Accent, string> = {
  berry: "bg-brand",
  terracotta: "bg-terracotta",
  sage: "bg-sage",
  blush: "bg-rose",
  sand: "bg-sand",
};

type ProductMediaPlaceholderProps = {
  label: string;
  accent?: Accent;
  className?: string;
  aspect?: "square" | "portrait" | "wide";
  note?: string;
};

/**
 * Tasteful self-created placeholder when clean product photography is missing.
 * Explicitly marked as temporary design media.
 */
export function ProductMediaPlaceholder({
  label,
  accent = "sand",
  className,
  aspect = "square",
  note = "Média temporaire",
}: ProductMediaPlaceholderProps) {
  const aspectClass =
    aspect === "portrait"
      ? "aspect-[4/5]"
      : aspect === "wide"
        ? "aspect-[16/10]"
        : "aspect-square";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-md)] bg-gradient-to-br",
        accents[accent],
        aspectClass,
        className,
      )}
      role="img"
      aria-label={label}
    >
      <div
        className="absolute inset-x-[12%] top-[18%] bottom-[22%] rounded-sm bg-[#C9A57C] shadow-[var(--shadow-lift)]"
        aria-hidden="true"
      >
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-[18%] rounded-t-sm opacity-95",
            lidTone[accent],
          )}
        />
        <div className="absolute inset-x-[8%] top-[28%] bottom-[12%] rounded-[2px] bg-[#F5D6DD]/90">
          <div className="absolute start-[10%] top-[18%] size-[22%] rounded-full bg-[#8B4E2A]/85 shadow-sm" />
          <div className="absolute start-[38%] top-[18%] size-[22%] rounded-full bg-[#8B4E2A]/75 shadow-sm" />
          <div className="absolute end-[12%] top-[14%] h-[42%] w-[14%] rounded-sm bg-[#FFF8EE]/80 shadow-sm" />
          <div className="absolute inset-x-[18%] bottom-[14%] h-[18%] rounded-sm bg-[#E8D9C8]" />
        </div>
        <p className="absolute inset-x-0 top-[7%] text-center font-display text-[clamp(0.7rem,2.2vw,1.1rem)] text-surface">
          candy.
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/25 to-transparent px-4 pb-4 pt-10">
        <p className="font-display text-base text-surface drop-shadow-sm md:text-lg">
          {label}
        </p>
        <p className="text-[0.65rem] uppercase tracking-[0.16em] text-surface/80">
          {note}
        </p>
      </div>
    </div>
  );
}
