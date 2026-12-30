"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Avisa al servidor de cada página vista (sin cookies ni datos personales). */
export function PageViewTracker() {
  const pathname = usePathname();
  const lastTracked = useRef<string | null>(null);

  useEffect(() => {
    // Una sola vez por página (aunque el efecto se ejecute dos veces).
    if (lastTracked.current === pathname) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("tema")) return; // Vistas previas del CRM: no cuentan.
    // El referrer solo vale en la primera página; luego es navegación interna.
    const landing = lastTracked.current === null;
    const referrer = landing ? document.referrer : "";
    lastTracked.current = pathname;
    const body = JSON.stringify({ path: pathname, referrer, landing, utm: params.get("utm_source"), campaign: params.get("utm_campaign") });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
      fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
    }
  }, [pathname]);

  return null;
}
