"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { SeasonEffect } from "@/components/site/SeasonEffect";
import { EFFECTS, type ActiveSeason, type EffectId } from "@/lib/seasons";
import type { BlackFridayDiscounts, OfferSetting } from "@/data/home-sections";
import { WhatsappIcon } from "@/components/site/WhatsappIcon";
import { trackWhatsappClick, whatsappUrl } from "@/lib/whatsapp";
import { fmt, localePath, type Locale } from "@/i18n/config";
import type { UiText } from "@/i18n/ui";

type ExtrasText = UiText["extras"] & { whatsappMessage: string };

type SiteState = {
  offer: OfferSetting | null;
  season: ActiveSeason | null;
  discounts: BlackFridayDiscounts | null;
};

const EFFECT_OFF_KEY = "yx-effect-off";
const OFFER_OFF_KEY = "yx-offer-off";

/**
 * Extras de la web: el botón de WhatsApp y, controlados desde el CRM, la oferta
 * del momento y el efecto de la fecha especial. Se piden al cargar para que las páginas sigan
 * siendo estáticas. Con `?tema=nieve` (o cualquier efecto) se ve una vista previa.
 */
export function SiteExtras({ lang, t }: { lang: Locale; t: ExtrasText }) {
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState<SiteState | null>(null);
  const [effectOff, setEffectOff] = useState(false);
  const [offerOff, setOfferOff] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/site?lang=${lang}`)
      .then((response) => (response.ok ? (response.json() as Promise<SiteState>) : null))
      .then((data: SiteState | null) => {
        if (cancelled || !data) return;
        const preview = new URLSearchParams(window.location.search).get("tema");
        if (preview && preview in EFFECTS) {
          data.season = { slug: `preview-${preview}`, name: "Vista previa", effect: preview as EffectId };
        }
        const seasonKey = data.season?.slug ?? "";
        setEffectOff(!preview && localStorage.getItem(EFFECT_OFF_KEY) === seasonKey);
        setOfferOff(sessionStorage.getItem(OFFER_OFF_KEY) === (data.offer?.text ?? ""));
        setState(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const whatsappButton = (raised: boolean) => (
    <a
      href={whatsappUrl(t.whatsappMessage)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={trackWhatsappClick}
      aria-label={t.whatsappLabel}
      title={t.whatsappLabel}
      className={`yx-no-print fixed right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 ring-1 ring-black/5 transition-[transform,bottom] duration-200 hover:scale-105 sm:right-6 ${
        raised ? "bottom-20 lg:bottom-6" : "bottom-4 sm:bottom-6"
      }`}
    >
      <WhatsappIcon className="h-7 w-7" />
    </a>
  );

  if (!state) return whatsappButton(false);

  const { season, discounts } = state;
  const bestDiscount = discounts ? Math.max(...Object.values(discounts)) : 0;
  const offer: OfferSetting | null =
    state.offer ??
    (bestDiscount > 0
      ? { enabled: true, text: fmt(t.blackFriday, { percent: bestDiscount }), ctaLabel: t.blackFridayCta, href: "/#precios", until: "" }
      : null);

  const showEffect = season && !effectOff && !reduceMotion;

  const offerVisible = Boolean(offer && !offerOff);

  return (
    <>
      {showEffect && <SeasonEffect effect={season.effect} />}
      {whatsappButton(offerVisible)}

      <div className="yx-no-print pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {offer && !offerOff && (
          <div className="pointer-events-auto flex max-w-xl items-center gap-3 rounded-full bg-brand-ink py-2 pl-5 pr-2 text-sm text-brand-paper shadow-xl shadow-brand-indigo/20 ring-1 ring-white/10">
            <span className="h-2 w-2 flex-none rounded-full bg-brand-accent" aria-hidden="true" />
            <span className="text-pretty">{offer.text}</span>
            {offer.href && (
              <a
                href={offer.href.startsWith("/") ? localePath(lang, offer.href) : offer.href}
                className="flex-none rounded-full bg-brand-accent px-4 py-1.5 font-semibold text-brand-ink transition-colors hover:bg-brand-accent-dark"
              >
                {offer.ctaLabel || t.offerCta}
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem(OFFER_OFF_KEY, offer.text);
                setOfferOff(true);
              }}
              className="flex h-8 w-8 flex-none items-center justify-center rounded-full text-brand-paper/60 hover:bg-white/10 hover:text-brand-paper"
              aria-label={t.closeOffer}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {showEffect && (
        <button
          type="button"
          onClick={() => {
            localStorage.setItem(EFFECT_OFF_KEY, season.slug);
            setEffectOff(true);
          }}
          className="yx-no-print fixed bottom-6 left-6 z-50 hidden rounded-full bg-white/95 px-3 py-1.5 text-xs text-brand-muted shadow ring-1 ring-black/10 hover:text-brand-ink sm:block"
        >
          {t.removeEffect}
        </button>
      )}
    </>
  );
}
