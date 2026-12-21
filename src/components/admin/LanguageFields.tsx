"use client";

import { useState } from "react";

export function LanguageFields({
  frLabel,
  arLabel,
  childrenFr,
  childrenAr,
}: {
  frLabel: string;
  arLabel: string;
  childrenFr: React.ReactNode;
  childrenAr: React.ReactNode;
}) {
  const [tab, setTab] = useState<"fr" | "ar">("fr");
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          className={`min-h-11 rounded-[0.75rem] px-3 text-sm ${tab === "fr" ? "bg-brand text-surface" : "bg-ivory"}`}
          onClick={() => setTab("fr")}
        >
          {frLabel}
        </button>
        <button
          type="button"
          className={`min-h-11 rounded-[0.75rem] px-3 text-sm ${tab === "ar" ? "bg-brand text-surface" : "bg-ivory"}`}
          onClick={() => setTab("ar")}
        >
          {arLabel}
        </button>
      </div>
      <div className={tab === "fr" ? "space-y-3" : "hidden"}>{childrenFr}</div>
      <div className={tab === "ar" ? "space-y-3" : "hidden"} dir="rtl">
        {childrenAr}
      </div>
    </div>
  );
}
