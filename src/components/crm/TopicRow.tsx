"use client";

import { useState } from "react";
import Link from "next/link";
import { deleteTopicAction, moveTopicAction, reuseTopicAction } from "@/app/crm/blog-actions";
import { ConfirmButton } from "@/components/crm/ConfirmButton";
import { TopicForm } from "@/components/crm/TopicForm";
import type { BlogTopic } from "@/lib/blog-n8n";

export function TopicRow({
  topic,
  position,
  isFirst,
  isLast,
  sectorLabel,
  sectors,
}: {
  topic: BlogTopic;
  position: number | null;
  isFirst: boolean;
  isLast: boolean;
  sectorLabel: string;
  sectors: { id: string; label: string }[];
}) {
  const [editing, setEditing] = useState(false);
  const pending = topic.status === "pendiente";

  if (editing) {
    return (
      <li className="bg-crm-sunken px-6 py-5">
        <TopicForm topic={topic} sectors={sectors} onDone={() => setEditing(false)} />
        <button type="button" onClick={() => setEditing(false)} className="mt-3 text-sm text-crm-muted underline">
          Cancelar
        </button>
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-3 px-5 py-4 sm:flex-nowrap sm:px-6">
      <span
        className={`mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
          position === 1 ? "bg-brand-coral text-white" : "bg-crm-sunken text-crm-muted"
        }`}
        aria-hidden="true"
      >
        {pending ? position : "✓"}
      </span>
      <div className="min-w-0 flex-1 basis-[calc(100%-3rem)] sm:basis-auto">
        <p className={`font-medium ${pending ? "text-crm-text" : "text-crm-muted"}`}>{topic.title}</p>
        <p className="mt-0.5 text-xs text-crm-muted">
          Busca: «{topic.keyword}» · {sectorLabel}
          {position === 1 ? " · el próximo lunes" : ""}
        </p>
        {topic.angle ? <p className="mt-1 line-clamp-2 text-xs text-crm-muted">{topic.angle}</p> : null}
        {!pending && topic.used_post_id ? (
          <Link href={`/crm/blog/${topic.used_post_id}`} className="mt-1 inline-block text-xs font-medium text-crm-text underline">
            Ver el borrador
          </Link>
        ) : null}
      </div>
      <div className="ml-11 flex flex-none flex-wrap items-center gap-1.5 sm:ml-0 sm:justify-end">
        {pending ? (
          <>
            <form action={moveTopicAction}>
              <input type="hidden" name="id" value={topic.id} />
              <input type="hidden" name="direction" value="up" />
              <button className="crm-btn px-2 py-1 text-xs disabled:opacity-30" disabled={isFirst} aria-label="Subir">
                ↑
              </button>
            </form>
            <form action={moveTopicAction}>
              <input type="hidden" name="id" value={topic.id} />
              <input type="hidden" name="direction" value="down" />
              <button className="crm-btn px-2 py-1 text-xs disabled:opacity-30" disabled={isLast} aria-label="Bajar">
                ↓
              </button>
            </form>
            <button type="button" onClick={() => setEditing(true)} className="crm-btn px-2.5 py-1 text-xs">
              Editar
            </button>
          </>
        ) : (
          <form action={reuseTopicAction}>
            <input type="hidden" name="id" value={topic.id} />
            <button className="crm-btn px-2.5 py-1 text-xs">Volver a la cola</button>
          </form>
        )}
        <form action={deleteTopicAction}>
          <input type="hidden" name="id" value={topic.id} />
          <ConfirmButton message="¿Borrar este tema de la lista?" className="crm-btn-danger px-2.5 py-1 text-xs">
            Borrar
          </ConfirmButton>
        </form>
      </div>
    </li>
  );
}
