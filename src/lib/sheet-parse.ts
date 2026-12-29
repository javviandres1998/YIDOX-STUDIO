/**
 * Lectura de hojas de cálculo en el navegador, sin librerías: CSV (con ; , o tabulador)
 * y Excel .xlsx (que es un ZIP con XML dentro). Devuelve la primera hoja como filas de texto.
 */

export type Sheet = { headers: string[]; rows: string[][] };

/* ---------------------------------------------------------------- CSV */

function decodeText(buffer: ArrayBuffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    // Excel en Windows guarda los CSV en Windows-1252 (acentos y eñes).
    return new TextDecoder("windows-1252").decode(buffer);
  }
}

export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const firstLine = text.slice(0, text.indexOf("\n") === -1 ? undefined : text.indexOf("\n"));
  const counts = { ";": 0, ",": 0, "\t": 0 } as Record<string, number>;
  let inQuotes = false;
  for (const char of firstLine) {
    if (char === '"') inQuotes = !inQuotes;
    else if (!inQuotes && char in counts) counts[char]++;
  }
  const delimiter = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][1] > 0 ? Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') inQuotes = false;
      else field += char;
    } else if (char === '"' && field === "") inQuotes = true;
    else if (char === delimiter) {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
}

/* --------------------------------------------------------------- XLSX */

async function unzip(buffer: ArrayBuffer, wanted: (name: string) => boolean) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let end = -1;
  for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("El archivo no es un Excel válido.");
  const entries = view.getUint16(end + 10, true);
  let offset = view.getUint32(end + 16, true);
  const files = new Map<string, string>();
  const decoder = new TextDecoder("utf-8");

  for (let n = 0; n < entries; n++) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    offset += 46 + nameLength + extraLength + commentLength;
    if (!wanted(name)) continue;

    const dataStart = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
    const data = bytes.slice(dataStart, dataStart + compressedSize);
    if (method === 0) files.set(name, decoder.decode(data));
    else if (method === 8) {
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      files.set(name, await new Response(stream).text());
    }
  }
  return files;
}

function columnIndex(ref: string) {
  let index = 0;
  for (const char of ref.replace(/\d+$/, "")) index = index * 26 + (char.charCodeAt(0) - 64);
  return index - 1;
}

export async function parseXlsx(buffer: ArrayBuffer): Promise<string[][]> {
  const files = await unzip(buffer, (name) => name === "xl/sharedStrings.xml" || name === "xl/workbook.xml" || name === "xl/_rels/workbook.xml.rels" || name.startsWith("xl/worksheets/sheet"));
  const parser = new DOMParser();
  const xml = (name: string) => (files.has(name) ? parser.parseFromString(files.get(name)!, "application/xml") : null);

  // Primera hoja según el libro (no siempre se llama sheet1.xml).
  let sheetPath = [...files.keys()].filter((name) => name.startsWith("xl/worksheets/sheet")).sort()[0];
  const workbook = xml("xl/workbook.xml");
  const rels = xml("xl/_rels/workbook.xml.rels");
  const firstSheet = workbook?.getElementsByTagName("sheet")[0];
  const relId = firstSheet?.getAttribute("r:id") ?? firstSheet?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
  if (relId && rels) {
    const target = [...rels.getElementsByTagName("Relationship")].find((rel) => rel.getAttribute("Id") === relId)?.getAttribute("Target");
    if (target) {
      const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
      if (files.has(path)) sheetPath = path;
    }
  }
  if (!sheetPath) throw new Error("El Excel no tiene ninguna hoja.");

  const shared = [...(xml("xl/sharedStrings.xml")?.getElementsByTagName("si") ?? [])].map((si) =>
    [...si.getElementsByTagName("t")].map((node) => node.textContent ?? "").join("")
  );
  const sheet = xml(sheetPath)!;
  const rows: string[][] = [];
  for (const rowNode of sheet.getElementsByTagName("row")) {
    const row: string[] = [];
    let position = 0;
    for (const cell of rowNode.getElementsByTagName("c")) {
      const ref = cell.getAttribute("r");
      const index = ref ? columnIndex(ref) : position;
      position = index + 1;
      const type = cell.getAttribute("t");
      const raw = cell.getElementsByTagName("v")[0]?.textContent ?? "";
      const value =
        type === "s"
          ? (shared[Number(raw)] ?? "")
          : type === "inlineStr"
            ? [...cell.getElementsByTagName("t")].map((node) => node.textContent ?? "").join("")
            : type === "b"
              ? raw === "1"
                ? "Sí"
                : "No"
              : raw;
      row[index] = value;
    }
    rows.push(Array.from(row, (value) => value ?? ""));
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
}

/** Lee un archivo .csv, .txt o .xlsx y separa la cabecera del resto. */
export async function readSheet(file: File): Promise<Sheet> {
  const buffer = await file.arrayBuffer();
  const isXlsx = /\.xlsx$/i.test(file.name) || new Uint8Array(buffer.slice(0, 2)).join(",") === "80,75";
  if (/\.xls$/i.test(file.name)) throw new Error("Ese es el formato antiguo de Excel (.xls). Ábrelo y guárdalo como .xlsx o .csv.");
  const all = isXlsx ? await parseXlsx(buffer) : parseCsv(decodeText(buffer));
  if (all.length < 2) throw new Error("El archivo está vacío o solo tiene la cabecera.");
  const width = Math.max(...all.map((row) => row.length));
  const pad = (row: string[]) => Array.from({ length: width }, (_, index) => (row[index] ?? "").trim());
  return { headers: pad(all[0]), rows: all.slice(1).map(pad) };
}

/* -------------------------------------------------- Columnas → campos */

export const PROSPECT_FIELDS = [
  { id: "name", label: "Nombre de la empresa", aliases: ["nombre", "empresa", "name", "title", "titulo", "razon social", "business name", "company", "negocio", "nombre comercial"] },
  { id: "category", label: "Categoría / actividad", aliases: ["categoria", "category", "type", "tipo", "actividad", "sector", "main category", "categories", "subtypes", "rubro"] },
  { id: "website", label: "Web", aliases: ["web", "website", "sitio web", "url", "site", "pagina web", "domain", "dominio"] },
  { id: "phone", label: "Teléfono", aliases: ["telefono", "phone", "tel", "movil", "phone number", "telefono 1", "phone 1", "international phone"] },
  { id: "email", label: "Email", aliases: ["email", "correo", "e-mail", "mail", "emails", "email 1", "correo electronico"] },
  { id: "city", label: "Población", aliases: ["ciudad", "city", "poblacion", "municipio", "localidad", "town", "locality"] },
  { id: "address", label: "Dirección", aliases: ["direccion", "address", "full address", "full_address", "domicilio", "street", "calle"] },
  { id: "google_rating", label: "Nota en Google", aliases: ["valoracion", "rating", "puntuacion", "nota", "stars", "estrellas", "average rating"] },
  { id: "google_reviews", label: "Nº de reseñas", aliases: ["resenas", "reviews", "num resenas", "reviews count", "reviews_count", "opiniones", "user ratings total", "numero de resenas", "review count"] },
  { id: "employees", label: "Empleados", aliases: ["empleados", "employees", "trabajadores", "plantilla", "size", "tamano", "num empleados"] },
  { id: "contact_name", label: "Persona de contacto", aliases: ["contacto", "persona de contacto", "contact", "owner", "nombre contacto", "contact name", "responsable", "gerente"] },
  { id: "notes", label: "Notas", aliases: ["notas", "notes", "observaciones", "comentarios", "description", "descripcion"] },
] as const;

export type ProspectField = (typeof PROSPECT_FIELDS)[number]["id"];

const plain = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_\-.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Adivina qué columna es cada campo por el nombre de la cabecera (se puede corregir en pantalla). */
export function guessMapping(headers: string[]): (ProspectField | "")[] {
  const used = new Set<string>();
  const result: (ProspectField | "")[] = headers.map(() => "");
  // Primero coincidencias exactas, luego parciales.
  for (const exact of [true, false]) {
    headers.forEach((header, index) => {
      if (result[index]) return;
      const name = plain(header);
      if (!name) return;
      const field = PROSPECT_FIELDS.find(
        (item) => !used.has(item.id) && item.aliases.some((alias) => (exact ? name === alias : alias.length > 3 && name.includes(alias)))
      );
      if (field) {
        result[index] = field.id;
        used.add(field.id);
      }
    });
  }
  return result;
}

export function parseNumber(value: string) {
  const match = value.replace(/\s/g, "").match(/\d+(?:[.,]\d+)*/);
  if (!match) return null;
  let text = match[0];
  // «1.234» o «1,234» son miles; «4,5» o «4.5» son decimales.
  if (/^\d{1,3}([.,]\d{3})+$/.test(text)) text = text.replace(/[.,]/g, "");
  else text = text.replace(",", ".");
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}
