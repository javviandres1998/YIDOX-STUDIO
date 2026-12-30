"use client";

import type { ReactNode, SyntheticEvent } from "react";

const block = (e: SyntheticEvent) => e.preventDefault();

/**
 * Texto de solo lectura: no se puede seleccionar, copiar, cortar ni arrastrar,
 * y el menú del botón derecho / pulsación larga queda desactivado.
 * Es una barrera disuasoria (el texto sigue en el HTML para Google y lectores de pantalla).
 */
export function NoCopy({ children }: { children: ReactNode }) {
  return (
    <div
      className="select-none [-webkit-touch-callout:none]"
      onCopy={block}
      onCut={block}
      onContextMenu={block}
      onDragStart={block}
    >
      {children}
    </div>
  );
}
