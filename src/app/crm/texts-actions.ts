"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { listTextPaths } from "@/i18n/content";
import { defaultText, markReviewed, resetText, saveText, translateWithAi } from "@/lib/site-texts";

export type TextActionResult = { ok: true; value?: string } | { ok: false; error: string };

const input = z.object({
  path: z.string().min(1).max(200),
  lang: z.enum(["es", "ca", "en"]),
  value: z.string().max(60_000, "El texto es demasiado largo.").optional(),
});

type Checked = { data: z.infer<typeof input>; error?: undefined } | { data?: undefined; error: string };

function check(raw: unknown): Checked {
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos no válidos." };
  if (!listTextPaths().includes(parsed.data.path)) return { error: "Ese texto no existe." };
  return { data: parsed.data };
}

function refresh() {
  revalidatePath("/crm/textos");
  revalidatePath("/", "layout");
}

/** Marcas {así} de un texto, para avisar si una traducción se las come. */
function marks(text: string) {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(",");
}

export async function saveTextAction(raw: unknown): Promise<TextActionResult> {
  await requireUser();
  const checked = check(raw);
  if (!checked.data) return { ok: false, error: checked.error };
  const { path, lang, value = "" } = checked.data;
  if (!value.trim()) return { ok: false, error: "El texto no puede quedar vacío." };
  const expected = marks(defaultText(path, "es"));
  if (marks(value) !== expected) {
    const list = expected ? expected.split(",").map((mark) => `{${mark}}`).join(" ") : "ninguna";
    return { ok: false, error: `Las marcas entre llaves tienen que quedar igual (${list}): la web las cambia por datos reales.` };
  }
  try {
    await saveText(path, lang, value);
  } catch (error) {
    console.error("[textos] No se pudo guardar:", error);
    return { ok: false, error: "No se ha podido guardar. Inténtalo de nuevo." };
  }
  refresh();
  return { ok: true };
}

export async function resetTextAction(raw: unknown): Promise<TextActionResult> {
  await requireUser();
  const checked = check(raw);
  if (!checked.data) return { ok: false, error: checked.error };
  await resetText(checked.data.path, checked.data.lang);
  refresh();
  return { ok: true };
}

export async function markReviewedAction(raw: unknown): Promise<TextActionResult> {
  await requireUser();
  const checked = check(raw);
  if (!checked.data) return { ok: false, error: checked.error };
  await markReviewed(checked.data.path, checked.data.lang);
  refresh();
  return { ok: true };
}

/** Propone una traducción con IA a partir del español. No guarda. */
export async function translateTextAction(raw: unknown): Promise<TextActionResult> {
  await requireUser();
  const checked = check(raw);
  if (!checked.data) return { ok: false, error: checked.error };
  const { lang, value = "" } = checked.data;
  if (lang === "es") return { ok: false, error: "El español es el texto original." };
  try {
    const translated = await translateWithAi(value, lang);
    if (marks(translated) !== marks(value)) {
      return { ok: false, error: "La IA ha cambiado alguna marca entre llaves {así}. Tradúcelo a mano o vuelve a probar." };
    }
    return { ok: true, value: translated };
  } catch (error) {
    console.error("[textos] La IA no ha podido traducir:", error);
    return { ok: false, error: "La IA no ha podido traducirlo ahora. Prueba otra vez en un momento." };
  }
}
