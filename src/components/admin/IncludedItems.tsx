"use client";

import { useState } from "react";
import Image from "next/image";
import { Gift } from "lucide-react";

export function IncludedItems({
  items,
  moreLabel,
}: {
  items: { id: string; name: string; thumb?: string }[];
  moreLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const visible = open ? items : items.slice(0, 3);
  const extra = items.length - 3;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {visible.map((item) => (
        <span key={item.id} className="inline-flex items-center gap-1 text-sm">
          {item.thumb ? (
            <Image src={item.thumb} alt="" width={28} height={28} className="size-7 object-contain" />
          ) : (
            <Gift className="size-7 text-muted" />
          )}
          <span>{item.name}</span>
        </span>
      ))}
      {extra > 0 ? (
        <button
          type="button"
          className="min-h-11 text-sm text-brand"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "−" : `+${extra}`}
          <span className="sr-only">{moreLabel}</span>
        </button>
      ) : null}
    </div>
  );
}
