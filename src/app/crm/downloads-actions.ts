"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createOpportunity, findOrCreateClient } from "@/lib/sales-db";
import { getGuide } from "@/data/guides";
import type { Download } from "@/lib/downloads";
import { CALCULATOR_GUIDE, summarizeCalcDetails } from "@/lib/calculator";

/** Pasa a alguien que pidió la guía al embudo (como cliente potencial con una oportunidad nueva). */
export async function moveDownloadToPipelineAction(formData: FormData) {
  await requireUser();
  const id = Number(formData.get("id"));
  const db = await getDb();
  const row = await db.prepare("SELECT * FROM downloads WHERE id = ?").bind(id).first<Download>();
  if (!row) return;
  if (row.lead_id) redirect(`/crm/embudo/${row.lead_id}`);

  const guide = getGuide(row.guide);
  const isCalc = row.guide === CALCULATOR_GUIDE;
  const consent = row.marketing && !row.unsubscribed_at ? "Acepta recibir consejos y novedades." : "No acepta recibir novedades por email.";
  const clientId = await findOrCreateClient(db, { name: row.name, company: row.company, email: row.email });
  const leadId = await createOpportunity(db, {
    clientId,
    source: isCalc ? "calculadora" : "guia",
    lang: row.lang,
    message: (isCalc
      ? [`Usó la calculadora de la web el ${row.created_at.slice(0, 10)} y pidió el informe por email.`, ...(summarizeCalcDetails(row.details) ?? []), consent]
      : [
          `Pidió la guía «${guide?.title ?? row.guide}» el ${row.created_at.slice(0, 10)}.`,
          row.downloads > 0 ? "Abrió el enlace de descarga." : "Todavía no ha abierto el enlace de descarga.",
          consent,
        ]
    ).join("\n"),
  });
  await db.prepare("UPDATE downloads SET lead_id = ?, updated_at = datetime('now') WHERE id = ?").bind(leadId, id).run();
  if (row.visit_source) {
    await db.prepare("UPDATE leads SET visit_source = ?, visit_campaign = ? WHERE id = ?").bind(row.visit_source, row.visit_campaign ?? null, leadId).run();
  }
  revalidatePath("/crm/descargas");
  redirect(`/crm/embudo/${leadId}`);
}

/** Borra los datos de una descarga (por ejemplo, si la persona lo pide). */
export async function deleteDownloadAction(formData: FormData) {
  await requireUser();
  const db = await getDb();
  await db.prepare("DELETE FROM downloads WHERE id = ?").bind(Number(formData.get("id"))).run();
  revalidatePath("/crm/descargas");
}
