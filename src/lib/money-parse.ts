const MAX_PRICE_MINOR = 10_000_000;

/** Accept 95, 95,50 or 95.50 DH and return integer centimes. */
export function parseDhToMinor(raw: string): number | null {
  const trimmed = raw.trim().replace(/\s/g, "").replace(/dh$/i, "").replace(/د\.م\.?$/, "");
  if (!trimmed) return null;
  const normalized = trimmed.replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const [major, fraction = ""] = normalized.split(".");
  const minor = Number(major) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isInteger(minor) || minor < 0 || minor > MAX_PRICE_MINOR) return null;
  return minor;
}

export function formatDhInput(minor: number | null): string {
  if (minor == null) return "";
  const major = minor / 100;
  return Number.isInteger(major) ? String(major) : major.toFixed(2).replace(".", ",");
}
