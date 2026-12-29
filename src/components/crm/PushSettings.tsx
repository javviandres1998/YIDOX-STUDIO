"use client";

import { useEffect, useState, useTransition } from "react";
import { removePushSubscriptionAction, savePushSubscriptionAction, testPushAction } from "@/app/crm/actions";

type Status = "checking" | "unsupported" | "ios-install" | "blocked" | "off" | "on";

function keyToBytes(base64url: string) {
  const normal = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(normal + "=".repeat((4 - (normal.length % 4)) % 4));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

function deviceName() {
  const ua = navigator.userAgent;
  const system = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "Otro";
  const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  const app = window.matchMedia("(display-mode: standalone)").matches ? " (app)" : "";
  return `${system}${browser ? ` · ${browser}` : ""}${app}`;
}

async function detect(): Promise<{ status: Status; endpoint: string | null }> {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    return { status: ios && !standalone ? "ios-install" : "unsupported", endpoint: null };
  }
  if (Notification.permission === "denied") return { status: "blocked", endpoint: null };
  const registration = await navigator.serviceWorker.getRegistration("/crm/");
  const subscription = await registration?.pushManager.getSubscription();
  return { status: subscription ? "on" : "off", endpoint: subscription?.endpoint ?? null };
}

/** Activar o desactivar los avisos en el dispositivo desde el que se abre el CRM. */
export function PushSettings({ publicKey }: { publicKey: string }) {
  const [status, setStatus] = useState<Status>("checking");
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let alive = true;
    detect()
      .then((result) => {
        if (!alive) return;
        setStatus(result.status);
        setEndpoint(result.endpoint);
      })
      .catch(() => alive && setStatus("unsupported"));
    return () => {
      alive = false;
    };
  }, []);

  const enable = () =>
    startTransition(async () => {
      setMessage(null);
      try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setStatus(permission === "denied" ? "blocked" : "off");
          return;
        }
        const registration = await navigator.serviceWorker.register("/crm/sw.js", { scope: "/crm/", updateViaCache: "none" });
        await navigator.serviceWorker.ready;
        const subscription =
          (await registration.pushManager.getSubscription()) ??
          (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(publicKey) }));
        const result = await savePushSubscriptionAction(subscription.toJSON(), deviceName());
        if (!result.ok) throw new Error("save");
        setEndpoint(subscription.endpoint);
        setStatus("on");
        setMessage("Listo. Pulsa «Enviar prueba» para comprobarlo.");
      } catch (error) {
        console.error(error);
        setMessage("No se han podido activar. Vuelve a intentarlo o prueba desde otro navegador.");
      }
    });

  const disable = () =>
    startTransition(async () => {
      setMessage(null);
      const registration = await navigator.serviceWorker.getRegistration("/crm/");
      const subscription = await registration?.pushManager.getSubscription();
      const current = subscription?.endpoint ?? endpoint;
      await subscription?.unsubscribe().catch(() => undefined);
      if (current) await removePushSubscriptionAction(current);
      setEndpoint(null);
      setStatus("off");
    });

  const test = () =>
    startTransition(async () => {
      const result = await testPushAction();
      setMessage(
        result.sent > 0
          ? `Aviso enviado a ${result.sent} dispositivo(s). Debería llegarte en unos segundos.`
          : "No se ha podido enviar. Desactiva y vuelve a activar los avisos en este dispositivo."
      );
    });

  return (
    <div className="flex flex-col gap-3">
      {status === "checking" && <p className="text-sm text-crm-muted">Comprobando este dispositivo…</p>}
      {status === "unsupported" && <p className="text-sm text-crm-muted">Este navegador no admite avisos. Prueba con Chrome, Edge, Firefox o Safari actualizados.</p>}
      {status === "ios-install" && (
        <div className="rounded-xl bg-crm-sunken p-4 text-sm">
          <p className="font-medium">En iPhone, primero instala el CRM como app:</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-crm-muted">
            <li>
              En Safari, pulsa <strong className="text-crm-text">Compartir</strong> (el cuadrado con la flecha).
            </li>
            <li>
              Elige <strong className="text-crm-text">Añadir a pantalla de inicio</strong> y confirma.
            </li>
            <li>Abre el CRM desde el icono nuevo, entra en Ajustes y activa los avisos aquí.</li>
          </ol>
        </div>
      )}
      {status === "blocked" && (
        <p className="text-sm text-crm-warn">
          Los avisos están bloqueados para esta web. Actívalos en los ajustes del navegador (o del móvil, en Notificaciones → Yidox CRM) y recarga.
        </p>
      )}
      {(status === "off" || status === "on") && (
        <div className="flex flex-wrap items-center gap-3">
          <span className={`text-sm font-medium ${status === "on" ? "text-crm-positive" : "text-crm-muted"}`}>
            {status === "on" ? "● Activados en este dispositivo" : "○ Desactivados en este dispositivo"}
          </span>
          <span className="flex-1" />
          {status === "on" ? (
            <>
              <button type="button" onClick={test} disabled={pending} className="crm-btn">
                Enviar prueba
              </button>
              <button type="button" onClick={disable} disabled={pending} className="crm-btn">
                Desactivar
              </button>
            </>
          ) : (
            <button type="button" onClick={enable} disabled={pending} className="crm-btn-primary">
              {pending ? "Activando…" : "Activar avisos"}
            </button>
          )}
        </div>
      )}
      {message && <p className="text-sm text-crm-muted">{message}</p>}
    </div>
  );
}
