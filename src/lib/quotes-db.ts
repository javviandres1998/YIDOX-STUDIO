import "server-only";
import { getDb } from "@/lib/db";
import type { QuoteData, QuoteLine } from "@/lib/quote";

export type StoredQuote = QuoteData & { id: number; status: string; createdAt: string; updatedAt: string };

type QuoteRow = {
  id: number;
  lead_id: number | null;
  title: string;
  client_name: string | null;
  client_company: string | null;
  items: string;
  discount_type: "pct" | "eur";
  discount_value: number;
  include_vat: number;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

export function rowToQuote(row: QuoteRow): StoredQuote {
  return {
    id: row.id,
    leadId: row.lead_id,
    title: row.title,
    clientName: row.client_name ?? "",
    clientCompany: row.client_company ?? "",
    lines: JSON.parse(row.items) as QuoteLine[],
    discountType: row.discount_type,
    discountValue: row.discount_value,
    includeVat: row.include_vat === 1,
    notes: row.notes ?? "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getQuote(id: number): Promise<StoredQuote | null> {
  const db = await getDb();
  const row = await db.prepare("SELECT * FROM quotes WHERE id = ?").bind(id).first<QuoteRow>();
  return row ? rowToQuote(row) : null;
}

export async function listQuotes(): Promise<StoredQuote[]> {
  const db = await getDb();
  const { results } = await db.prepare("SELECT * FROM quotes ORDER BY updated_at DESC LIMIT 300").all<QuoteRow>();
  return results.map(rowToQuote);
}

export type CatalogService = {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  billing: "unico" | "mensual";
};

export async function getCatalog(): Promise<CatalogService[]> {
  const db = await getDb();
  const { results } = await db
    .prepare("SELECT id, name, COALESCE(description, '') AS description, category, price, billing FROM services WHERE active = 1 ORDER BY category, sort, id")
    .all<CatalogService>();
  return results;
}

/** Oportunidades a las que se puede vincular un presupuesto: "Cliente · título". */
export type LeadOption = { id: number; name: string; company: string | null; label: string };

export async function getLeadOptions(): Promise<LeadOption[]> {
  const db = await getDb();
  const { results } = await db
    .prepare(
      `SELECT l.id, COALESCE(c.contact_name, l.name) AS name, c.name AS company,
              c.name || ' · ' || COALESCE(l.title, 'Oportunidad #' || l.id) AS label
       FROM leads l JOIN clients c ON c.id = l.client_id
       ORDER BY CASE WHEN l.status IN ('nuevo', 'contactado', 'reunion', 'propuesta') THEN 0 ELSE 1 END, l.created_at DESC
       LIMIT 300`
    )
    .all<LeadOption>();
  return results;
}
