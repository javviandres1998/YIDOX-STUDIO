import { Fragment, type ReactNode } from "react";

/**
 * Texto traducido con piezas dentro: <Rich text="Desde {price} + 29 €/mes" values={{ price: <b>590 €</b> }} />.
 * Las marcas {nombre} que no estén en `values` se dejan tal cual.
 */
export function Rich({ text, values }: { text: string; values: Record<string, ReactNode> }) {
  const parts = text.split(/(\{\w+\})/g);
  return (
    <>
      {parts.map((part, index) => {
        const key = part.match(/^\{(\w+)\}$/)?.[1];
        return <Fragment key={index}>{key && key in values ? values[key] : part}</Fragment>;
      })}
    </>
  );
}
