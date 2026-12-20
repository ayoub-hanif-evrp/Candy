const ZONE = "Africa/Casablanca";

export function casablancaParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function startOfCasablancaDay(date = new Date()) {
  const { year, month, day } = casablancaParts(date);
  return new Date(`${year}-${month}-${day}T00:00:00+01:00`);
}

export function daysAgoCasablanca(days: number, date = new Date()) {
  const start = startOfCasablancaDay(date);
  start.setUTCDate(start.getUTCDate() - days);
  return start;
}

export function formatAdminDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : "fr-MA", {
    timeZone: ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
