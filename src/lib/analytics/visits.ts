import { createHash, randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { casablancaParts, startOfCasablancaDay } from "@/lib/admin/time";

export const VISITOR_COOKIE = "candy_vid";

export function visitDayKey(date = new Date()) {
  const parts = casablancaParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function hashVisitorId(visitorId: string) {
  const secret = process.env.AUTH_SECRET ?? "candy-visit";
  return createHash("sha256").update(`${secret}:${visitorId}`).digest("hex");
}

export function isLikelyBot(userAgent: string | null) {
  return /bot|crawl|spider|slurp|preview/i.test(userAgent ?? "");
}

function isVisitorId(value: string | undefined): value is string {
  return Boolean(value && /^[a-zA-Z0-9-]{8,80}$/.test(value));
}

export async function recordStorefrontVisit() {
  const store = await cookies();
  const existing = store.get(VISITOR_COOKIE)?.value;
  const visitorId = isVisitorId(existing) ? existing : randomUUID();
  store.set(VISITOR_COOKIE, visitorId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === "production",
  });

  const dayKey = visitDayKey();
  const visitorHash = hashVisitorId(visitorId);
  const alreadyCounted = await prisma.siteVisitorDay.findUnique({
    where: { dayKey_visitorHash: { dayKey, visitorHash } },
  });
  if (alreadyCounted) return;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.siteVisitorDay.create({
        data: { dayKey, visitorHash },
      });
      await tx.siteVisitDay.upsert({
        where: { dayKey },
        create: { dayKey, visitors: 1 },
        update: { visitors: { increment: 1 } },
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return;
    }
    throw error;
  }
}

export async function loadVisitSeries(days: number) {
  const todayStart = startOfCasablancaDay();
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(todayStart);
    date.setUTCDate(date.getUTCDate() - i);
    keys.push(visitDayKey(date));
  }
  const startKey = keys[0] ?? visitDayKey();
  const rows = await prisma.siteVisitDay.findMany({
    where: { dayKey: { gte: startKey } },
  });
  const byDay = new Map(rows.map((row) => [row.dayKey, row.visitors]));
  const series = keys.map((day) => ({ day, value: byDay.get(day) ?? 0 }));
  return {
    today: byDay.get(visitDayKey()) ?? 0,
    periodTotal: series.reduce((sum, point) => sum + point.value, 0),
    series,
  };
}
