"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { WhatsappIcon } from "@/components/site/WhatsappIcon";
import { BookingPicker } from "@/components/site/BookingPicker";
import { trackWhatsappClick, whatsappUrl } from "@/lib/whatsapp";
import { localePath, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

export type ContactHubText = {
  chat: UiText["chat"];
  booking: UiText["booking"];
  common: UiText["common"];
};

type Message = { role: "user" | "assistant"; content: string; booking?: string };
type Contact = { leadId: number; name: string; email: string; phone: string; company: string };
type View = "menu" | "chat" | "booking";

const STORE_KEY = "yx-chat";

/** Convierte las direcciones de la web que escribe el asistente (/reservar, /servicios/…) en enlaces. */
function Linkified({ text, lang }: { text: string; lang: Locale }) {
  const parts = text.split(/((?:https:\/\/yidox-studio\.cloud)?\/(?:#[a-z-]+|(?:servicios|sectores|casos|blog|reservar|que-necesito|guia|automatizaciones)(?:\/[a-z0-9-]+)*))/g);
  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
        const path = part.replace("https://yidox-studio.cloud", "");
        return (
          <Link key={index} href={localePath(lang, path)} className="font-medium text-brand-indigo-deep underline underline-offset-2">
            {part}
          </Link>
        );
      })}
    </>
  );
}

export function ContactHub({ lang, t, raised }: { lang: Locale; t: ContactHubText; raised: boolean }) {
  const c = t.chat;
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("menu");
  const [messages, setMessages] = useState<Message[]>([]);
  const [contact, setContact] = useState<Contact | null>(null);
  const [bookingTopic, setBookingTopic] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limited, setLimited] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // La conversación se guarda solo en esta pestaña (no en el servidor) para no perderla al cambiar de página.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "null") as { messages?: Message[]; contact?: Contact } | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved?.messages?.length) setMessages(saved.messages.slice(-30));
      if (saved?.contact) setContact(saved.contact);
    } catch {
      // Sin almacenamiento, empieza de cero.
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ messages, contact }));
    } catch {
      // Navegación privada o almacenamiento lleno: no pasa nada.
    }
  }, [messages, contact]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy, view]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open && view === "chat") inputRef.current?.focus();
    else if (open) panelRef.current?.querySelector<HTMLElement>("button, a")?.focus();
  }, [open, view]);

  async function send(text: string) {
    const content = text.trim().slice(0, 1500);
    if (!content || busy || limited) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next);
    setDraft("");
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.slice(-20).map(({ role, content: body }) => ({ role, content: body })),
          lang,
          ...(contact ? { leadId: contact.leadId } : {}),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        openBooking?: { topic: string } | null;
        contact?: Contact | null;
        error?: string;
        limit?: boolean;
      };
      if (!response.ok) {
        if (data.limit) setLimited(true);
        setError(data.error ?? c.error);
        setMessages(messages);
        setDraft(content);
        return;
      }
      if (data.contact) setContact(data.contact);
      if (data.openBooking) setBookingTopic(data.openBooking.topic);
      setMessages([
        ...next,
        { role: "assistant", content: data.reply || (data.openBooking ? c.bookCall : c.contactSaved), booking: data.openBooking ? data.openBooking.topic : undefined },
      ]);
    } catch {
      setError(c.error);
      setMessages(messages);
      setDraft(content);
    } finally {
      setBusy(false);
    }
  }

  const header = (title: string, back: boolean) => (
    <div className="flex items-center gap-2 border-b border-black/5 px-4 py-3">
      {back && (
        <button type="button" onClick={() => setView("menu")} className="flex h-8 w-8 items-center justify-center rounded-full text-brand-muted hover:bg-brand-mist hover:text-brand-ink" aria-label={c.back}>
          ←
        </button>
      )}
      <p className="flex-1 font-heading text-base font-medium text-brand-ink">{title}</p>
      <button
        type="button"
        onClick={() => {
          setOpen(false);
          buttonRef.current?.focus();
        }}
        className="flex h-8 w-8 items-center justify-center rounded-full text-brand-muted hover:bg-brand-mist hover:text-brand-ink"
        aria-label={t.common.close}
      >
        ✕
      </button>
    </div>
  );

  const option = (props: { onClick?: () => void; href?: string; icon: React.ReactNode; title: string; hint: string; tone: string }) => {
    const inner = (
      <>
        <span className={`flex h-10 w-10 flex-none items-center justify-center rounded-full ${props.tone}`}>{props.icon}</span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block text-sm font-semibold text-brand-ink">{props.title}</span>
          <span className="block text-xs text-brand-muted">{props.hint}</span>
        </span>
        <span className="text-brand-muted" aria-hidden="true">
          →
        </span>
      </>
    );
    const className = "flex w-full items-center gap-3 rounded-2xl bg-brand-mist/60 px-3 py-3 ring-1 ring-black/5 transition-colors hover:bg-brand-mist hover:ring-brand-indigo/30";
    return props.href ? (
      <a href={props.href} target="_blank" rel="noopener noreferrer" onClick={props.onClick} className={className}>
        {inner}
      </a>
    ) : (
      <button type="button" onClick={props.onClick} className={className}>
        {inner}
      </button>
    );
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="yx-contact-hub"
        aria-label={c.open}
        title={c.open}
        className={`yx-no-print fixed right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-ink text-brand-paper shadow-lg shadow-black/20 ring-1 ring-white/10 transition-[transform,bottom] duration-200 hover:scale-105 sm:right-6 ${
          raised ? "bottom-20 lg:bottom-6" : "bottom-4 sm:bottom-6"
        } ${open ? "max-sm:hidden" : ""}`}
      >
        {open ? (
          <span className="text-xl" aria-hidden="true">
            ✕
          </span>
        ) : (
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 5h16v11H9l-5 4z" />
            <path d="M8 9.5h8M8 12.5h5" />
          </svg>
        )}
        {!open && <span className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full bg-[#25D366] ring-2 ring-brand-ink" aria-hidden="true" />}
      </button>

      {open && (
        <div
          id="yx-contact-hub"
          ref={panelRef}
          role="dialog"
          aria-label={c.title}
          className={`yx-no-print fixed inset-x-2 bottom-2 z-50 flex max-h-[85dvh] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/25 ring-1 ring-black/10 sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[23rem] ${view === "chat" ? "h-[85dvh] sm:h-[36rem]" : ""}`}
        >
          {view === "menu" && (
            <>
              {header(c.title, false)}
              <div className="space-y-2.5 p-4">
                <p className="pb-1 text-sm text-brand-muted">{c.lead}</p>
                {option({
                  onClick: () => setView("chat"),
                  title: c.assistant,
                  hint: c.assistantHint,
                  tone: "bg-brand-ink text-brand-paper",
                  icon: (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 3v3M5 9h14v10H5zM9 13h.01M15 13h.01M9.5 16.5h5" />
                    </svg>
                  ),
                })}
                {option({
                  href: whatsappUrl(t.common.whatsappMessage),
                  onClick: trackWhatsappClick,
                  title: c.whatsapp,
                  hint: c.whatsappHint,
                  tone: "bg-[#25D366] text-white",
                  icon: <WhatsappIcon className="h-5 w-5" />,
                })}
                {option({
                  onClick: () => setView("booking"),
                  title: c.call,
                  hint: c.callHint,
                  tone: "bg-brand-accent text-brand-ink",
                  icon: (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />
                    </svg>
                  ),
                })}
              </div>
            </>
          )}

          {view === "chat" && (
            <>
              {header(c.assistantName, true)}
              <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
                <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-brand-mist px-3.5 py-2.5 text-sm leading-relaxed text-brand-ink">{c.greeting}</div>
                {messages.length === 0 && (
                  <div className="flex flex-wrap gap-2">
                    {[c.suggestion1, c.suggestion2, c.suggestion3].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void send(suggestion)}
                        className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-brand-ink ring-1 ring-black/15 hover:ring-brand-indigo"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
                {messages.map((message, index) =>
                  message.role === "user" ? (
                    <div key={index} className="ml-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-tr-md bg-brand-ink px-3.5 py-2.5 text-sm leading-relaxed text-brand-paper">
                      {message.content}
                    </div>
                  ) : (
                    <div key={index} className="max-w-[85%] space-y-2">
                      <div className="whitespace-pre-line rounded-2xl rounded-tl-md bg-brand-mist px-3.5 py-2.5 text-sm leading-relaxed text-brand-ink">
                        <Linkified text={message.content.replace(/\*\*/g, "")} lang={lang} />
                      </div>
                      {message.booking !== undefined && (
                        <button
                          type="button"
                          onClick={() => {
                            setBookingTopic(message.booking ?? "");
                            setView("booking");
                          }}
                          className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-4 py-2 text-sm font-semibold text-brand-ink hover:bg-brand-accent-dark"
                        >
                          📅 {c.bookCall}
                        </button>
                      )}
                    </div>
                  )
                )}
                {contact && (
                  <p className="text-center text-xs font-medium text-emerald-700" role="status">
                    ✓ {c.contactSaved}
                  </p>
                )}
                {busy && (
                  <div className="inline-flex items-center gap-1 rounded-2xl rounded-tl-md bg-brand-mist px-3.5 py-3" aria-label={c.typing}>
                    {[0, 1, 2].map((dot) => (
                      <span key={dot} className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-muted" style={{ animationDelay: `${dot * 150}ms` }} />
                    ))}
                  </div>
                )}
                {error && (
                  <div className="space-y-2" role="alert">
                    <p className="text-sm text-red-700">{error}</p>
                    {limited && (
                      <button type="button" onClick={() => setView("booking")} className="rounded-full bg-brand-accent px-4 py-2 text-sm font-semibold text-brand-ink">
                        📅 {c.bookCall}
                      </button>
                    )}
                  </div>
                )}
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void send(draft);
                }}
                className="border-t border-black/5 p-3"
              >
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        void send(draft);
                      }
                    }}
                    rows={1}
                    maxLength={1500}
                    placeholder={c.placeholder}
                    aria-label={c.placeholder}
                    disabled={limited}
                    className="max-h-28 min-h-[2.75rem] flex-1 resize-none rounded-2xl border border-black/15 bg-brand-surface px-3.5 py-2.5 text-base outline-none focus:border-brand-indigo sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busy || !draft.trim() || limited}
                    className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-accent text-brand-ink transition-colors hover:bg-brand-accent-dark disabled:opacity-50"
                    aria-label={c.send}
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                </div>
                <p className="mt-2 text-[11px] leading-snug text-brand-muted">
                  {c.note}{" "}
                  <Link href={localePath(lang, "/privacidad")} className="underline">
                    {t.common.privacyPolicy}
                  </Link>
                </p>
              </form>
            </>
          )}

          {view === "booking" && (
            <>
              {header(c.call, true)}
              <div className="flex-1 overflow-y-auto p-4">
                <BookingPicker
                  lang={lang}
                  t={t.booking}
                  common={t.common}
                  via={messages.length ? "chat" : "web"}
                  compact
                  initial={{ name: contact?.name, email: contact?.email, phone: contact?.phone, company: contact?.company, topic: bookingTopic }}
                />
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
