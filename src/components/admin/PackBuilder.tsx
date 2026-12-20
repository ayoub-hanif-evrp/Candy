"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

export type PackChoice = {
  id: string;
  name: string;
  sku: string;
  thumb?: string;
  kind: string;
};

export function PackBuilder({
  locale,
  itemId,
  choices,
  labels,
  action,
}: {
  locale: string;
  itemId: string;
  choices: PackChoice[];
  labels: {
    search: string;
    quantity: string;
    gift: string;
    add: string;
  };
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(choices[0]?.id ?? "");
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return choices;
    return choices.filter(
      (choice) =>
        choice.name.toLowerCase().includes(q) ||
        choice.sku.toLowerCase().includes(q) ||
        choice.id.toLowerCase().includes(q),
    );
  }, [choices, query]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="itemId" value={itemId} />
      <input type="hidden" name="stockUnitId" value={selected} />
      <label className="block text-sm">
        {labels.search}
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="mt-1 w-full rounded border border-border px-3 py-2 text-sm"
        />
      </label>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {visible.map((choice) => (
          <button
            key={choice.id}
            type="button"
            onClick={() => setSelected(choice.id)}
            className={`rounded-[0.5rem] border p-2 text-start text-sm ${
              selected === choice.id ? "border-brand bg-blush/40" : "border-border bg-surface"
            }`}
          >
            {choice.thumb ? (
              <Image
                src={choice.thumb}
                alt=""
                width={96}
                height={96}
                className="mb-2 h-16 w-full object-contain"
              />
            ) : (
              <span className="mb-2 block h-16 bg-ivory" />
            )}
            <span className="block font-medium">{choice.name}</span>
            <span className="block text-xs text-muted">{choice.sku}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          name="quantity"
          type="number"
          min={1}
          defaultValue={1}
          aria-label={labels.quantity}
          className="w-20 rounded border border-border px-2 py-2 text-sm"
        />
        <label className="flex items-center gap-1 text-sm">
          <input type="checkbox" name="isGift" />
          {labels.gift}
        </label>
        <button
          className="rounded bg-brand px-3 py-2 text-sm text-surface"
          disabled={!selected}
        >
          {labels.add}
        </button>
      </div>
    </form>
  );
}
