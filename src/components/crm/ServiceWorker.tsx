"use client";

import { useEffect } from "react";

/** Registra el service worker del CRM: necesario para instalarlo como app y recibir avisos. */
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/crm/sw.js", { scope: "/crm/", updateViaCache: "none" }).catch((error) => {
      console.error("[crm] No se ha podido registrar el service worker:", error);
    });
  }, []);
  return null;
}
