"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { importProspectsAction } from "@/app/crm/actions";
import { PROSPECT_FIELDS, guessMapping, parseNumber, readSheet, type ProspectField, type Sheet } from "@/lib/sheet-parse";
import { detectSector, scoreProspect } from "@/data/prospeccion";

const CHUNK = 250;
const MAX_ROWS = 5000;
const NUMERIC: ProspectField[] = ["google_rating", "google_reviews", "employees"];

type Row = Partial<Record<Exclude<ProspectField, "name">, string | number | null>> & { name: string };

function buildRows(sheet: Sheet, mapping: (ProspectField | "")[]): Row[] {
  return sheet.rows.slice(0, MAX_ROWS).map((cells) => {
    const values: Record<string, string | number | null> = {};
    mapping.forEach((field, index) => {
      if (!field) return;
      const value = cells[index] ?? "";
      if (NUMERIC.includes(field)) values[field] = value ? parseNumber(value) : null;
      else if (!values[field]) values[field] = value || null;
    });
    return { ...values, name: String(values.name ?? "").trim() } as Row;
  });
}

/** Importar empresas desde Excel o CSV: leer → revisar columnas → importar en bloques. */
export function ProspectImporter() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [mapping, setMapping] = useState<(ProspectField | "")[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<{ created: number; duplicates: number; skipped: number } | null>(null);

  const rows = useMemo(() => (sheet ? buildRows(sheet, mapping) : []), [sheet, mapping]);
  const valid = rows.filter((row) => row.name);
  const hasName = mapping.includes("name");

  const load = async (picked: File) => {
    setError(null);
    setResult(null);
    setSheet(null);
    try {
      const parsed = await readSheet(picked);
      setFile(picked);
      setSheet(parsed);
      setMapping(guessMapping(parsed.headers));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se ha podido leer el archivo.");
    }
  };

  const run = async () => {
    if (!file || !valid.length) return;
    setError(null);
    const totals = { created: 0, duplicates: 0, skipped: rows.length - valid.length };
    let importId: number | null = null;
    setProgress({ done: 0, total: valid.length });
    try {
      for (let start = 0; start < valid.length; start += CHUNK) {
        const chunk = valid.slice(start, start + CHUNK);
        const response = await importProspectsAction({ filename: file.name, importId, rows: chunk });
        if (!response.ok) throw new Error(response.error);
        importId = response.importId;
        totals.created += response.created;
        totals.duplicates += response.duplicates;
        totals.skipped += response.skipped;
        setProgress({ done: Math.min(start + CHUNK, valid.length), total: valid.length });
      }
      setResult(totals);
      setSheet(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Se ha cortado la importación. Lo ya importado se queda; vuelve a subir el archivo y los repetidos se saltan.");
    } finally {
      setProgress(null);
    }
  };

  if (result) {
    return (
      <div className="crm-card">
        <p className="font-heading text-xl font-medium">Importación terminada</p>
        <ul className="mt-4 flex flex-col gap-1.5 text-sm">
          <li>
            <strong className="text-crm-positive">{result.created}</strong> empresas nuevas en Prospección
          </li>
          <li className="text-crm-muted">{result.duplicates} repetidas o que ya eran clientes (no se han duplicado)</li>
          {result.skipped > 0 && <li className="text-crm-muted">{result.skipped} filas sin nombre (saltadas)</li>}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/crm/prospeccion?ver=por_contactar" className="crm-btn-primary">
            Ver la lista por puntuación
          </Link>
          <button type="button" className="crm-btn" onClick={() => setResult(null)}>
            Importar otro archivo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        className="crm-card flex flex-col items-center gap-3 border-2 border-dashed border-crm-line py-10 text-center"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const picked = event.dataTransfer.files[0];
          if (picked) void load(picked);
        }}
      >
        <input
          ref={input}
          type="file"
          accept=".csv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const picked = event.target.files?.[0];
            if (picked) void load(picked);
            event.target.value = "";
          }}
        />
        <p className="font-heading text-lg font-medium">{file && sheet ? file.name : "Arrastra aquí tu Excel o CSV"}</p>
        <p className="text-sm text-crm-muted">
          {sheet ? `${sheet.rows.length} filas · ${sheet.headers.length} columnas` : "Formatos: .xlsx o .csv (separado por comas o punto y coma). La primera fila debe ser la cabecera."}
        </p>
        <button type="button" className="crm-btn" onClick={() => input.current?.click()}>
          {sheet ? "Elegir otro archivo" : "Elegir archivo"}
        </button>
        {error && <p className="text-sm text-crm-hot">{error}</p>}
      </div>

      {sheet && (
        <>
          <section className="crm-card">
            <h2 className="font-heading text-lg font-medium">1. Revisa qué es cada columna</h2>
            <p className="mt-1 text-sm text-crm-muted">Lo he adivinado por el nombre de la cabecera. Corrige lo que no cuadre; las columnas en «No importar» se ignoran.</p>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
              {sheet.headers.map((header, index) => (
                <label key={index} className="flex flex-col gap-1.5 rounded-xl bg-crm-sunken p-3">
                  <span className="truncate text-xs text-crm-muted" title={header}>
                    {header || `Columna ${index + 1}`} · <em className="not-italic text-crm-text">{sheet.rows[0]?.[index] || "—"}</em>
                  </span>
                  <select
                    value={mapping[index] ?? ""}
                    onChange={(event) => {
                      const value = event.target.value as ProspectField | "";
                      setMapping((current) => current.map((field, position) => (position === index ? value : field === value && value ? "" : field)));
                    }}
                    className="crm-input"
                  >
                    <option value="">No importar</option>
                    {PROSPECT_FIELDS.map((field) => (
                      <option key={field.id} value={field.id}>
                        {field.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {!hasName && <p className="mt-4 text-sm font-medium text-crm-hot">Falta indicar qué columna es el «Nombre de la empresa».</p>}
          </section>

          {hasName && (
            <section className="crm-card !p-0">
              <div className="border-b border-crm-line px-6 py-4">
                <h2 className="font-heading text-lg font-medium">2. Vista previa</h2>
                <p className="mt-1 text-sm text-crm-muted">
                  {valid.length} empresas con nombre{rows.length - valid.length > 0 ? ` · ${rows.length - valid.length} filas sin nombre se saltarán` : ""}
                  {sheet.rows.length > MAX_ROWS ? ` · solo se importan las ${MAX_ROWS} primeras` : ""}. Las repetidas y las que ya son clientes se saltan solas.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="text-left text-xs uppercase tracking-wider text-crm-muted">
                    <tr>
                      <th className="px-6 py-2 font-medium">Puntos</th>
                      <th className="px-3 py-2 font-medium">Empresa</th>
                      <th className="px-3 py-2 font-medium">Sector detectado</th>
                      <th className="px-3 py-2 font-medium">Población</th>
                      <th className="px-3 py-2 font-medium">Contacto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-crm-line">
                    {valid.slice(0, 8).map((row, index) => {
                      const sector = detectSector(row.category as string, row.name, row.notes as string);
                      const score = scoreProspect({
                        sector,
                        website: (row.website as string) ?? null,
                        email: (row.email as string) ?? null,
                        phone: (row.phone as string) ?? null,
                        city: (row.city as string) ?? null,
                        address: (row.address as string) ?? null,
                        google_rating: (row.google_rating as number) ?? null,
                        google_reviews: (row.google_reviews as number) ?? null,
                        employees: (row.employees as number) ?? null,
                      }).total;
                      return (
                        <tr key={index}>
                          <td className="px-6 py-2.5 font-semibold tabular-nums">{score}</td>
                          <td className="max-w-56 truncate px-3 py-2.5 font-medium">{row.name}</td>
                          <td className="px-3 py-2.5 text-crm-muted">{sector ?? "—"}</td>
                          <td className="px-3 py-2.5 text-crm-muted">{(row.city as string) ?? "—"}</td>
                          <td className="px-3 py-2.5 text-crm-muted">{[row.phone ? "Tel." : null, row.email ? "Email" : null, row.website ? "Web" : null].filter(Boolean).join(" · ") || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center gap-4 border-t border-crm-line px-6 py-4">
                <button type="button" disabled={Boolean(progress) || !valid.length} onClick={run} className="crm-btn-primary">
                  {progress ? `Importando… ${progress.done} de ${progress.total}` : `Importar ${Math.min(valid.length, MAX_ROWS)} empresas`}
                </button>
                {progress && (
                  <span className="h-1.5 w-48 overflow-hidden rounded-full bg-crm-sunken">
                    <span className="block h-full bg-brand-accent transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                  </span>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
