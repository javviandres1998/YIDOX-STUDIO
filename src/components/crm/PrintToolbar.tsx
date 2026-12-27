"use client";

import { useEffect } from "react";

/**
 * Barra para guardar el presupuesto en PDF con el diálogo de impresión del
 * navegador («Guardar como PDF»). Con ?imprimir=1 se abre sola.
 */
export function PrintToolbar({ backHref, fileName }: { backHref: string; fileName: string }) {
  useEffect(() => {
    const previousTitle = document.title;
    // El navegador usa el título como nombre del PDF.
    document.title = fileName;
    if (new URLSearchParams(window.location.search).get("imprimir") === "1") {
      const timer = window.setTimeout(() => window.print(), 600);
      return () => {
        window.clearTimeout(timer);
        document.title = previousTitle;
      };
    }
    return () => {
      document.title = previousTitle;
    };
  }, [fileName]);

  return (
    <div className="yx-no-print mx-auto mb-6 flex max-w-3xl items-center justify-between px-4">
      <a href={backHref} className="text-sm text-brand-muted hover:text-brand-ink">
        ← Volver al presupuesto
      </a>
      <button type="button" onClick={() => window.print()} className="crm-btn-primary">
        Descargar PDF
      </button>
    </div>
  );
}
