/**
 * Rutas de texto: cada texto de la web tiene una dirección única, por ejemplo
 * "hero.title", "cases.raquel-estilistas.summary" o "sectors.peluquerias.faqs.2.a".
 * En las listas de cosas con `slug` o `id` se usa ese nombre en vez de la posición,
 * para que la dirección no cambie si se reordenan.
 */

/** Campos que no son texto (enlaces, colores, identificadores…): no se traducen ni se editan. */
const NON_TEXT_KEYS = new Set([
  "slug",
  "id",
  "href",
  "to",
  "src",
  "url",
  "tone",
  "bar",
  "dot",
  "color",
  "kind",
  "planId",
  "caseSlugs",
  "automationSlugs",
  "sectorSlugs",
  "caseSlug",
  "recommendedPlan",
  "imagePath",
  "file",
  "landing",
]);

type Node = unknown;

function entityKey(item: Node): string | null {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    const record = item as Record<string, unknown>;
    if (typeof record.slug === "string") return record.slug;
    if (typeof record.id === "string") return record.id;
  }
  return null;
}

/** Hijo de un objeto o lista por su clave (posición, slug o id). */
export function childOf(node: Node, key: string): Node {
  if (Array.isArray(node)) {
    if (/^\d+$/.test(key)) return node[Number(key)];
    return node.find((item) => entityKey(item) === key);
  }
  if (node && typeof node === "object") return (node as Record<string, unknown>)[key];
  return undefined;
}

/** Cambia el texto de una ruta. Devuelve false si la ruta no existe o no es un texto. */
export function setText(root: Node, path: string, value: string): boolean {
  const keys = path.split(".");
  const last = keys.pop()!;
  let node = root;
  for (const key of keys) {
    node = childOf(node, key);
    if (node === undefined || node === null) return false;
  }
  if (Array.isArray(node)) {
    const index = /^\d+$/.test(last) ? Number(last) : -1;
    if (index < 0 || typeof node[index] !== "string") return false;
    node[index] = value;
    return true;
  }
  if (node && typeof node === "object") {
    const record = node as Record<string, unknown>;
    if (typeof record[last] !== "string") return false;
    record[last] = value;
    return true;
  }
  return false;
}

export function getText(root: Node, path: string): string | undefined {
  let node = root;
  for (const key of path.split(".")) {
    node = childOf(node, key);
    if (node === undefined || node === null) return undefined;
  }
  return typeof node === "string" ? node : undefined;
}

/** Todas las rutas de texto de un objeto, en orden. */
export function textPaths(root: Node, prefix = ""): string[] {
  const out: string[] = [];
  const walk = (node: Node, path: string) => {
    if (typeof node === "string") {
      out.push(path);
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, `${path}.${entityKey(item) ?? index}`));
      return;
    }
    if (node && typeof node === "object") {
      for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
        if (NON_TEXT_KEYS.has(key)) continue;
        walk(value, path ? `${path}.${key}` : key);
      }
    }
  };
  walk(root, prefix);
  return out;
}
