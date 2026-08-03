import { safeJsonLdStringify } from "@/lib/jsonld";

type JsonLdProps = {
  data: Record<string, unknown>;
};

/**
 * Renderiza datos estructurados JSON-LD sin dangerouslySetInnerHTML: el JSON
 * (ya escapado) se pasa como children de texto plano del <script>, que el
 * navegador no interpreta como HTML.
 */
export function JsonLd({ data }: JsonLdProps) {
  return <script type="application/ld+json">{safeJsonLdStringify(data)}</script>;
}
