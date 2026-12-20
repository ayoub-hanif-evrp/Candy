"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

type AccordionItem = {
  id: string;
  title: string;
  body: string;
};

export function ProductAccordions({ items }: { items: AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-start text-sm font-medium text-espresso"
              aria-expanded={open}
              onClick={() => setOpenId(open ? null : item.id)}
            >
              {item.title}
              {open ? (
                <Minus className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
              ) : (
                <Plus className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
              )}
            </button>
            <div
              className={cn(
                "grid transition-[grid-template-rows] duration-200",
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden" aria-hidden={!open}>
                <p className="pb-4 text-sm leading-relaxed text-muted text-pretty">
                  {item.body}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
