"use client";

import { useEffect } from "react";
import Script from "next/script";
import { useConsent } from "@/lib/consent";
import { trackEvent, trackPlausible } from "@/lib/analytics";
import { advancedConsentMode, consentState, ensureGtag, gaId } from "@/lib/google-tag";

let configured = false;

// Prepara `gtag` y configura la medición de la propiedad de GA4 una sola vez.
function initGtag(id: string) {
  const gtag = ensureGtag();
  if (!configured) {
    configured = true;
    gtag("js", new Date());
    gtag("config", id);
  }
  return gtag;
}

// Enlaces de contacto de cualquier página y el evento que envía cada uno a GA4 y a Plausible.
// La página de reserva (/reunion) en sus tres idiomas: /reunion/, /ca/reunion/, /en/meeting/.
const bookingPage = /^\/(?:(?:es|ca)\/)?reunion\/?(?:[?#]|$)|^\/en\/meeting\/?(?:[?#]|$)/;
const contactLinks = [
  { match: (href: string) => href.startsWith("tel:"), event: "phone_click", goal: "Clic telefono" },
  { match: (href: string) => href.startsWith("mailto:"), event: "email_click", goal: "Clic correo" },
  { match: (href: string) => bookingPage.test(href), event: "booking_click", goal: "Clic agenda" },
] as const;

function contactLink(event: MouseEvent) {
  if (!(event.target instanceof Element)) return null;
  const href = event.target.closest("a")?.getAttribute("href");
  const link = href && contactLinks.find(({ match }) => match(href));
  return link ? { ...link, href } : null;
}

export function trackContactClick(event: MouseEvent) {
  const link = contactLink(event);
  if (!link) return;
  trackEvent(link.event, { link_url: link.href, page_path: window.location.pathname });
}

function trackContactClickPlausible(event: MouseEvent) {
  const link = contactLink(event);
  if (link) trackPlausible(link.goal);
}

// Google Analytics 4 (NEXT_PUBLIC_GA_ID) con Consent Mode v2 y eventos de contacto.
// Puede convivir con Tag Manager (NEXT_PUBLIC_GTM_ID); si ambos miden la misma propiedad de GA4,
// cada visita se contaría dos veces: en ese caso deja solo uno de los dos.
export default function GoogleAnalytics() {
  const consent = useConsent();
  // `consent` es `undefined` hasta leer la elección guardada en el navegador.
  const enabled = Boolean(gaId) && consent !== undefined && (advancedConsentMode || Boolean(consent?.analytics));

  useEffect(() => {
    if (enabled) initGtag(gaId!)("consent", "update", consentState(consent ?? null));
  }, [enabled, consent]);

  useEffect(() => {
    if (!enabled) return;
    document.addEventListener("click", trackContactClick, { capture: true });
    return () => document.removeEventListener("click", trackContactClick, { capture: true });
  }, [enabled]);

  // Plausible no usa cookies: cuenta los clics de contacto con o sin consentimiento.
  useEffect(() => {
    document.addEventListener("click", trackContactClickPlausible, { capture: true });
    return () => document.removeEventListener("click", trackContactClickPlausible, { capture: true });
  }, []);

  if (!enabled) return null;
  return <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />;
}
