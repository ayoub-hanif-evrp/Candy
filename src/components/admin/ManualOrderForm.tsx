"use client";

import { useMemo, useState } from "react";
import { formatMad } from "@/lib/money";
import { formatDhInput } from "@/lib/money-parse";
import type { AppLocale } from "@/i18n/routing";

type CatalogChoice = {
  id: string;
  kind: "product" | "pack";
  name: string;
  priceMinor: number | null;
};

type Line = {
  id: string;
  kind: "product" | "pack";
  quantity: number;
  unitPriceDh: string;
};

export function ManualOrderForm({
  locale,
  action,
  choices,
  today,
  labels,
}: {
  locale: AppLocale;
  action: (formData: FormData) => void | Promise<void>;
  choices: CatalogChoice[];
  today: string;
  labels: Record<string, string>;
}) {
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [lines, setLines] = useState<Line[]>([]);
  const [selected, setSelected] = useState(choices[0]?.id ?? "");
  const [shipping, setShipping] = useState("0");

  const review = useMemo(() => {
    const items = lines.reduce((sum, line) => {
      const minor = Math.round(Number(line.unitPriceDh.replace(",", ".")) * 100) || 0;
      return sum + minor * line.quantity;
    }, 0);
    const ship = Math.round(Number(shipping.replace(",", ".")) * 100) || 0;
    return { items, ship, total: items + ship };
  }, [lines, shipping]);

  function addLine() {
    const choice = choices.find((row) => row.id === selected);
    if (!choice) return;
    setLines((rows) => [
      ...rows,
      {
        id: choice.id,
        kind: choice.kind,
        quantity: 1,
        unitPriceDh: formatDhInput(choice.priceMinor),
      },
    ]);
  }

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="hidden" name="lines" value={JSON.stringify(lines)} />
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm">
          {labels.date}
          <input name="businessDate" type="date" defaultValue={today} required className="mt-1 w-full rounded border border-border px-3 py-2" />
        </label>
        <label className="block text-sm">
          {labels.customer}
          <input name="customerName" required className="mt-1 w-full rounded border border-border px-3 py-2" />
        </label>
        <label className="block text-sm">
          {labels.phone}
          <input name="phone" required className="mt-1 w-full rounded border border-border px-3 py-2" />
        </label>
        <label className="block text-sm">
          {labels.city}
          <input name="city" required className="mt-1 w-full rounded border border-border px-3 py-2" />
        </label>
      </div>
      <label className="block text-sm">
        {labels.address}
        <input name="address" className="mt-1 w-full rounded border border-border px-3 py-2" />
      </label>
      <label className="block text-sm">
        {labels.note}
        <textarea name="note" className="mt-1 w-full rounded border border-border px-3 py-2" />
      </label>

      <div className="space-y-3 rounded-[0.75rem] bg-surface p-4 hairline">
        <div className="flex flex-wrap gap-2">
          <select
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="min-h-11 flex-1 rounded border border-border px-3 text-sm"
          >
            {choices.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {choice.name}
              </option>
            ))}
          </select>
          <button type="button" onClick={addLine} className="min-h-11 rounded-[0.75rem] px-4 text-sm hairline">
            {labels.addItem}
          </button>
        </div>
        <ul className="space-y-2">
          {lines.map((line, index) => {
            const choice = choices.find((row) => row.id === line.id);
            return (
              <li key={`${line.id}-${index}`} className="grid gap-2 md:grid-cols-[1fr_5rem_7rem_auto]">
                <span className="text-sm">{choice?.name}</span>
                <label className="text-sm">
                  {labels.quantity}
                  <input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(event) =>
                      setLines((rows) =>
                        rows.map((row, rowIndex) =>
                          rowIndex === index
                            ? { ...row, quantity: Math.max(1, Number(event.target.value) || 1) }
                            : row,
                        ),
                      )
                    }
                    className="mt-1 w-full rounded border border-border px-2 py-2 text-sm"
                  />
                </label>
                <label className="text-sm">
                  {labels.unitPrice}
                  <input
                    value={line.unitPriceDh}
                    onChange={(event) =>
                      setLines((rows) =>
                        rows.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, unitPriceDh: event.target.value } : row,
                        ),
                      )
                    }
                    className="mt-1 w-full rounded border border-border px-2 py-2 text-sm"
                  />
                </label>
                <button
                  type="button"
                  className="text-sm text-muted"
                  onClick={() => setLines((rows) => rows.filter((_, rowIndex) => rowIndex !== index))}
                >
                  {labels.remove}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <label className="block text-sm">
        {labels.shipping}
        <input
          name="shippingDh"
          value={shipping}
          onChange={(event) => setShipping(event.target.value)}
          className="mt-1 w-full rounded border border-border px-3 py-2"
        />
      </label>

      <div className="rounded-[0.75rem] bg-ivory p-4 text-sm">
        <p>
          {labels.itemsTotal}: {formatMad(review.items, locale)}
        </p>
        <p>
          {labels.shipping}: {formatMad(review.ship, locale)}
        </p>
        <p className="font-medium">
          {labels.finalTotal}: {formatMad(review.total, locale)}
        </p>
      </div>

      <button className="min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface">{labels.save}</button>
    </form>
  );
}
