/**
 * Exporta todos los textos de la web en español (ruta → texto) y comprueba las traducciones.
 * Uso: npx tsx scripts/i18n-export.ts [salida.json]
 */
import { writeFileSync, readFileSync } from "node:fs";
import { BASE } from "../src/i18n/base";
import { getText, textPaths } from "../src/i18n/paths";

const paths = textPaths(BASE);
const source: Record<string, string> = {};
for (const path of paths) source[path] = getText(BASE, path) ?? "";

const out = process.argv[2];
if (out) writeFileSync(out, JSON.stringify(source, null, 2));

for (const lang of ["en", "ca"]) {
  const file = JSON.parse(readFileSync(new URL(`../src/i18n/translations/${lang}.json`, import.meta.url), "utf8")) as Record<string, string>;
  const missing = paths.filter((path) => !(path in file));
  const unknown = Object.keys(file).filter((path) => !(path in source));
  // Marcas {nombre} que tienen que seguir estando en la traducción.
  const badVars = paths.filter((path) => {
    if (!(path in file)) return false;
    const vars = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join(",");
    return vars(source[path]) !== vars(file[path]);
  });
  console.log(`${lang}: ${paths.length - missing.length}/${paths.length} traducidos, ${unknown.length} rutas desconocidas, ${badVars.length} con marcas distintas`);
  if (unknown.length) console.log("  desconocidas:", unknown.slice(0, 20));
  if (badVars.length) console.log("  marcas:", badVars.slice(0, 20));
  if (process.argv.includes("--missing")) console.log("  faltan:", missing);
}
