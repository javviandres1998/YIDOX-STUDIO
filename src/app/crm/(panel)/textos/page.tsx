import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { TEXT_GROUPS } from "@/i18n/content";
import { groupOf, listTextRows } from "@/lib/site-texts";
import { PageHeader, EmptyState } from "@/components/crm/ui";
import { TextRowEditor } from "@/components/crm/TextRowEditor";

export const metadata = { title: "Textos de la web" };

const PAGE_SIZE = 40;

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default async function TextsPage({ searchParams }: PageProps<"/crm/textos">) {
  await requireUser();
  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const query = one(params.q).trim();
  const onlyReview = one(params.revisar) === "1";
  const groupId = TEXT_GROUPS.some((group) => group.id === one(params.grupo)) ? one(params.grupo) : TEXT_GROUPS[0].id;
  const page = Math.max(1, Number.parseInt(one(params.pagina), 10) || 1);

  const rows = await listTextRows();
  const withGroup = rows.map((row) => ({ row, group: groupOf(row.path) }));
  const reviewCount = rows.filter((row) => row.review.length > 0).length;
  const changedCount = rows.filter((row) => Object.keys(row.overrides).length > 0).length;

  // Con búsqueda o con «revisar», se busca en todos los grupos.
  const searching = query !== "" || onlyReview;
  const needle = normalize(query);
  const filtered = withGroup.filter(({ row, group }) => {
    if (!searching) return group?.id === groupId;
    if (onlyReview && row.review.length === 0) return false;
    if (!needle) return true;
    const haystack = [row.path, ...Object.values(row.defaults), ...Object.values(row.overrides)].join(" ");
    return normalize(haystack).includes(needle);
  });
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const link = (changes: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { grupo: groupId, q: query || undefined, revisar: onlyReview ? "1" : undefined, ...changes };
    for (const [key, value] of Object.entries(merged)) if (value) next.set(key, value);
    return `/crm/textos?${next.toString()}`;
  };

  return (
    <>
      <PageHeader
        title="Textos de la web"
        description="Todos los textos de la web en español, catalán e inglés. Los cambios se ven en la web en unos segundos. Si cambias el español, el catalán y el inglés quedan marcados para revisar."
        actions={
          <a href="/en" target="_blank" rel="noopener" className="crm-btn">
            Ver la web en inglés ↗
          </a>
        }
      />

      <form action="/crm/textos" className="mb-5 flex flex-wrap items-center gap-2">
        <input type="hidden" name="grupo" value={groupId} />
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Buscar un texto (en cualquier idioma)…"
          className="crm-input max-w-md flex-1"
          aria-label="Buscar texto"
        />
        <label className="flex items-center gap-2 text-sm text-crm-muted">
          <input type="checkbox" name="revisar" value="1" defaultChecked={onlyReview} className="h-4 w-4 accent-brand-indigo" />
          Solo pendientes de revisar ({reviewCount})
        </label>
        <button className="crm-btn">Buscar</button>
        {searching && (
          <Link href={link({ q: undefined, revisar: undefined, pagina: undefined })} className="text-sm text-crm-link hover:underline">
            Quitar filtros
          </Link>
        )}
      </form>

      {!searching && (
        <nav aria-label="Partes de la web" className="mb-5 flex flex-wrap gap-1.5">
          {TEXT_GROUPS.map((group) => {
            const count = withGroup.filter((item) => item.group?.id === group.id).length;
            const toReview = withGroup.filter((item) => item.group?.id === group.id && item.row.review.length > 0).length;
            const active = group.id === groupId;
            return (
              <Link
                key={group.id}
                href={link({ grupo: group.id, pagina: undefined })}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm ring-1 ring-inset ${
                  active ? "bg-crm-text text-crm-bg ring-crm-text" : "bg-crm-surface text-crm-text ring-crm-line hover:ring-crm-link"
                }`}
              >
                {group.label} <span className="opacity-60">{count}</span>
                {toReview > 0 && <span className="ml-1 font-semibold text-crm-warn">· {toReview} por revisar</span>}
              </Link>
            );
          })}
        </nav>
      )}

      <p className="mb-3 text-sm text-crm-muted">
        {filtered.length} {filtered.length === 1 ? "texto" : "textos"}
        {searching ? (filtered.length === 1 ? " encontrado" : " encontrados") : ""} · {changedCount}{" "}
        {changedCount === 1 ? "cambiado" : "cambiados"} desde el CRM en total
        {pages > 1 && ` · página ${current} de ${pages}`}
      </p>

      {visible.length === 0 ? (
        <EmptyState>{onlyReview ? "No hay traducciones pendientes de revisar." : "No hay textos que coincidan con la búsqueda."}</EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map(({ row, group }) => (
            <TextRowEditor key={row.path} row={row} label={`${group?.label ?? "Otros"} · ${row.path}`} />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Páginas" className="mt-6 flex flex-wrap gap-1.5">
          {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
            <Link
              key={number}
              href={link({ pagina: String(number) })}
              aria-current={number === current ? "page" : undefined}
              className={`min-w-9 rounded-full px-3 py-1.5 text-center text-sm ring-1 ring-inset ${
                number === current ? "bg-crm-text text-crm-bg ring-crm-text" : "bg-crm-surface ring-crm-line hover:ring-crm-link"
              }`}
            >
              {number}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
