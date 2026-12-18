import { createHash } from "node:crypto";

export function hashFingerprint(parts: Record<string, unknown>): string {
  const payload = JSON.stringify(parts, Object.keys(parts).sort());
  return createHash("sha256").update(payload).digest("hex");
}

export function makePublicRef(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `CDY-${y}${m}${d}-${rand}`;
}

export function makeReceiptToken(): string {
  return createHash("sha256")
    .update(`${Date.now()}-${Math.random()}-${process.env.AUTH_SECRET ?? "x"}`)
    .digest("hex")
    .slice(0, 48);
}
