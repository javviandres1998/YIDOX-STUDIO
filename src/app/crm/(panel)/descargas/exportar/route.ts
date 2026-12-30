import { getCurrentUser } from "@/lib/auth";
import { listDownloads } from "@/lib/downloads";

function csvCell(value: string | null) {
  // Un valor que empieza por = + - @ lo ejecutaría Excel como fórmula: se neutraliza con un apóstrofo.
  const raw = value ?? "";
  const text = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",;\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV con quienes aceptaron recibir novedades y no se han dado de baja. */
export async function GET() {
  if (!(await getCurrentUser())) return new Response("No autorizado", { status: 401 });
  const rows = (await listDownloads()).filter((row) => row.marketing === 1 && !row.unsubscribed_at);
  const lines = [
    ["Nombre", "Email", "Empresa", "Permiso desde", "Enlace de baja"].join(";"),
    ...rows.map((row) =>
      [row.name, row.email, row.company, row.marketing_at, `https://yidox-studio.cloud/guia/baja?t=${row.token}`].map(csvCell).join(";")
    ),
  ];
  return new Response(`\uFEFF${lines.join("\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="suscriptores-yidox-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
