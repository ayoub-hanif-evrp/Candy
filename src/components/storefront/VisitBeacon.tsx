"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "@/i18n/navigation";

function casablancaDay() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function VisitBeacon() {
  const pathname = usePathname();
  const sentDay = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    const day = casablancaDay();
    const key = `candy.visit.${day}`;
    if (sentDay.current === day || sessionStorage.getItem(key) === "1") return;
    sentDay.current = day;
    void fetch("/api/visit", { method: "POST", credentials: "same-origin" })
      .then((response) => {
        if (response.ok) sessionStorage.setItem(key, "1");
        else sentDay.current = null;
      })
      .catch(() => {
        sentDay.current = null;
      });
  }, [pathname]);

  return null;
}
