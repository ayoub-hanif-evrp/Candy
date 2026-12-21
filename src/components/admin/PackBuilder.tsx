"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Gift } from "lucide-react";

export type PackChoice = {
  id: string;
  name: string;
  thumb?: string;
  kind: string;
};

export type PackDraftLine = {
  id: string;
  quantity: number;
  isGift: boolean;
};

export function PackBuilder({
  locale,
  itemId,
  choices,
  initial,
  labels,
  action,
}: {
  locale: string;
  itemId: string;
  choices: PackChoice[];
  initial: PackDraftLine[];
  labels: {
    edit: string;
    search: string;
    quantity: string;
    gift: string;
    cancel: string;
    confirm: string;
  };
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<PackDraftLine[]>(initial);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return choices;
    return choices.filter((choice) => choice.name.toLowerCase().includes(q));
  }, [choices, query]);

  function toggle(id: string) {
    setDraft((rows) => {
      const existing = rows.find((row) => row.id === id);
      if (existing) return rows.filter((row) => row.id !== id);
      return [...rows, { id, quantity: 1, isGift: false }];
    });
  }

  function move(id: string, direction: -1 | 1) {
    setDraft((rows) => {
      const index = rows.findIndex((row) => row.id === id);
      const swap = index + direction;
      if (index < 0 || swap < 0 || swap >= rows.length) return rows;
      const next = [...rows];
      [next[index], next[swap]] = [next[swap], next[index]];
      return next;
    });
  }

  return (
    <>
      <button
        type="button"
        className="min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface"
        onClick={() => {
          setDraft(initial);
          setOpen(true);
        }}
      >
        {labels.edit}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/30 p-0 md:items-center md:p-6">
          <div
            role="dialog"
            aria-modal="true"
            className="flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-[1rem] bg-surface md:rounded-[1rem]"
          >
            <div className="border-b border-border p-4">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.search}
                className="h-11 w-full rounded-[0.75rem] border border-border px-3 text-sm"
              />
            </div>
            <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
              {visible.map((choice) => {
                const selected = draft.find((row) => row.id === choice.id);
                return (
                  <li
                    key={choice.id}
                    className="flex items-center gap-3 rounded-[0.75rem] border border-border p-2"
                  >
                    <button
                      type="button"
                      onClick={() => toggle(choice.id)}
                      className={`flex min-h-11 min-w-0 flex-1 items-center gap-3 text-start ${
                        selected ? "text-brand" : "text-espresso"
                      }`}
                    >
                      {choice.thumb ? (
                        <Image
                          src={choice.thumb}
                          alt=""
                          width={32}
                          height={32}
                          className="size-8 object-contain"
                        />
                      ) : (
                        <Gift className="size-8 text-muted" />
                      )}
                      <span className="truncate">{choice.name}</span>
                    </button>
                    {selected ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          value={selected.quantity}
                          aria-label={labels.quantity}
                          className="w-16 rounded border border-border px-2 py-2 text-sm"
                          onChange={(event) =>
                            setDraft((rows) =>
                              rows.map((row) =>
                                row.id === choice.id
                                  ? {
                                      ...row,
                                      quantity: Math.max(1, Number(event.target.value) || 1),
                                    }
                                  : row,
                              ),
                            )
                          }
                        />
                        <label className="flex items-center gap-1 text-xs">
                          <input
                            type="checkbox"
                            checked={selected.isGift}
                            onChange={(event) =>
                              setDraft((rows) =>
                                rows.map((row) =>
                                  row.id === choice.id
                                    ? { ...row, isGift: event.target.checked }
                                    : row,
                                ),
                              )
                            }
                          />
                          {labels.gift}
                        </label>
                        <button type="button" onClick={() => move(choice.id, -1)}>
                          ↑
                        </button>
                        <button type="button" onClick={() => move(choice.id, 1)}>
                          ↓
                        </button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <div className="flex justify-end gap-2 border-t border-border p-4">
              <button
                type="button"
                className="min-h-11 rounded-[0.75rem] px-4 text-sm hairline"
                onClick={() => {
                  setDraft(initial);
                  setOpen(false);
                }}
              >
                {labels.cancel}
              </button>
              <form action={action}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="itemId" value={itemId} />
                <input type="hidden" name="composition" value={JSON.stringify(draft)} />
                <button className="min-h-11 rounded-[0.75rem] bg-brand px-4 text-sm text-surface">
                  {labels.confirm}
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
