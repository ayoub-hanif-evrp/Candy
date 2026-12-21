"use client";

import { useId, useState } from "react";

type Point = { day: string; value: number };
type Slice = { key: string; label: string; value: number; color: string };

export function CollectionsChart({
  points,
  emptyLabel,
  summary,
}: {
  points: Point[];
  emptyLabel: string;
  summary: string;
}) {
  const gradientId = useId();
  const [active, setActive] = useState<Point | null>(null);
  const width = 640;
  const height = 220;
  const pad = 24;
  const max = Math.max(1, ...points.map((point) => point.value));
  const coords = points.map((point, index) => {
    const x = pad + (index * (width - pad * 2)) / Math.max(1, points.length - 1);
    const y = height - pad - (point.value / max) * (height - pad * 2);
    return { ...point, x, y };
  });
  const line = coords.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${pad},${height - pad} ${line} ${width - pad},${height - pad}`;
  const hasValues = points.some((point) => point.value > 0);

  return (
    <figure className="space-y-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full" role="img" aria-label={summary}>
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-brand)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((tick) => {
          const y = height - pad - tick * (height - pad * 2);
          return (
            <line
              key={tick}
              x1={pad}
              x2={width - pad}
              y1={y}
              y2={y}
              stroke="var(--color-border)"
            />
          );
        })}
        {hasValues ? (
          <>
            <polygon points={area} fill={`url(#${gradientId})`} />
            <polyline points={line} fill="none" stroke="var(--color-brand)" strokeWidth="2" />
            {coords.map((point) => (
              <circle
                key={point.day}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="var(--color-brand)"
                tabIndex={0}
                onMouseEnter={() => setActive(point)}
                onFocus={() => setActive(point)}
              />
            ))}
          </>
        ) : null}
      </svg>
      <figcaption className="text-sm text-muted">
        {hasValues ? (active ? `${active.day}: ${active.value}` : summary) : emptyLabel}
      </figcaption>
    </figure>
  );
}

export function DeliveryDonut({
  slices,
  emptyLabel,
}: {
  slices: Slice[];
  emptyLabel: string;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  let offset = 0;
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  return (
    <div className="flex flex-wrap items-center gap-4">
      <svg viewBox="0 0 140 140" className="size-36" role="img">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--color-border)" strokeWidth="16" />
        {total
          ? slices.map((slice) => {
              const length = (slice.value / total) * circ;
              const node = (
                <circle
                  key={slice.key}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth="16"
                  strokeDasharray={`${length} ${circ - length}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 70 70)"
                />
              );
              offset += length;
              return node;
            })
          : null}
      </svg>
      <ul className="space-y-1 text-sm">
        {slices.map((slice) => (
          <li key={slice.key} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: slice.color }} />
            <span>
              {slice.label}: {slice.value}
            </span>
          </li>
        ))}
        {total === 0 ? <li className="text-muted">{emptyLabel}</li> : null}
      </ul>
    </div>
  );
}

export function SoldBars({
  rows,
  emptyLabel,
}: {
  rows: { id: string; name: string; qty: number; thumb?: string }[];
  emptyLabel: string;
}) {
  const max = Math.max(1, ...rows.map((row) => row.qty));
  if (!rows.length) return <p className="text-sm text-muted">{emptyLabel}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.id} className="space-y-1">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              {row.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={row.thumb} alt="" className="size-8 object-contain" />
              ) : (
                <span className="size-8 rounded bg-ivory" />
              )}
              <span className="truncate">{row.name}</span>
            </span>
            <span className="tabular-nums">{row.qty}</span>
          </div>
          <div className="h-2 rounded-full bg-ivory">
            <div
              className="h-2 rounded-full bg-brand"
              style={{ width: `${(row.qty / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
