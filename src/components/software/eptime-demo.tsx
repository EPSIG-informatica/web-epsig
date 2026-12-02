"use client";

import { useEffect, useRef, useState } from "react";
import { useLang, useT } from "@/components/lang-provider";
import type { Localized } from "@/lib/i18n";

// Demostraciones animadas de EpTime (public/animaciones/): la app del trabajador en un teléfono y
// el panel de administración en 16:9. Mismo protocolo que la demo de viviendas: la animación se
// controla por postMessage (mismo origen) con {target, cmd: "pause" | "play" | "goto", stage} y
// responde con {source, type: "state", stage, progress, paused}. En valenciano e inglés se carga
// con ?lang=ca / ?lang=en (cada animación lleva su propio diccionario).

type Etapa = { titulo: Localized; ms: number };
type Estado = { stage: number; progress: number; paused: boolean };

// Deben coincidir con NAMES y DUR del script de cada animación.
const etapasApp: Etapa[] = [
  { titulo: { es: "Fichar la entrada", ca: "Fitxar l'entrada", en: "Clock in" }, ms: 8600 },
  { titulo: { es: "Pausa y vuelta", ca: "Pausa i tornada", en: "Break and back" }, ms: 7800 },
  { titulo: { es: "Historial", ca: "Historial", en: "History" }, ms: 4400 },
  { titulo: { es: "Pedir vacaciones", ca: "Demanar vacances", en: "Request holidays" }, ms: 11900 },
  { titulo: { es: "Fichar la salida", ca: "Fitxar l'eixida", en: "Clock out" }, ms: 11200 },
];

const etapasPanel: Etapa[] = [
  { titulo: { es: "Quién trabaja ahora", ca: "Qui treballa ara", en: "Who's working now" }, ms: 6000 },
  { titulo: { es: "Aprobar vacaciones", ca: "Aprovar vacances", en: "Approve holidays" }, ms: 4900 },
  { titulo: { es: "Corregir un fichaje", ca: "Corregir un fitxatge", en: "Correct a time record" }, ms: 17400 },
  { titulo: { es: "Calendario de ausencias", ca: "Calendari d'absències", en: "Time-off calendar" }, ms: 8600 },
  { titulo: { es: "Informes para Odoo", ca: "Informes per a Odoo", en: "Reports for Odoo" }, ms: 12400 },
];

export function EptimeAppDemo() {
  const t = useT();
  return (
    <IframeDemo
      variant="phone"
      src="/animaciones/eptime-app.html"
      target="et-app"
      etapas={etapasApp}
      title={t(
        "Demostración animada de la app EpTime: fichar la entrada con ubicación, pausa, historial de horas, petición de vacaciones y salida",
        "Demostració animada de l'app EpTime: fitxar l'entrada amb ubicació, pausa, historial d'hores, petició de vacances i eixida",
        "Animated demo of the EpTime app: clocking in with location, taking a break, hours history, requesting holidays and clocking out",
      )}
      caption={t("App real con datos de demostración.", "App real amb dades de demostració.", "Real app with demo data.")}
    />
  );
}

export function EptimePanelDemo() {
  const t = useT();
  return (
    <IframeDemo
      variant="desktop"
      src="/animaciones/eptime-panel.html"
      target="et-panel"
      etapas={etapasPanel}
      windowLabel={t("eptime · panel de administración", "eptime · panell d'administració", "eptime · admin dashboard")}
      title={t(
        "Demostración animada del panel de EpTime: quién trabaja ahora, aprobación de vacaciones, corrección de un fichaje, calendario de ausencias y exportación del informe para Odoo",
        "Demostració animada del panell d'EpTime: qui treballa ara, aprovació de vacances, correcció d'un fitxatge, calendari d'absències i exportació de l'informe per a Odoo",
        "Animated demo of the EpTime dashboard: who's working now, approving holidays, correcting a time record, the time-off calendar and exporting the report for Odoo",
      )}
      caption={t("Panel real con una empresa de demostración.", "Panell real amb una empresa de demostració.", "Real dashboard with a demo company.")}
    />
  );
}

function IframeDemo({
  variant,
  src,
  target,
  etapas,
  windowLabel,
  title,
  caption,
}: {
  variant: "phone" | "desktop";
  src: string;
  target: string;
  etapas: Etapa[];
  windowLabel?: string;
  title: string;
  caption: string;
}) {
  const t = useT();
  const lang = useLang();
  const marcoRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pausadoPorUsuario = useRef(false);
  const [estado, setEstado] = useState<Estado>({ stage: 0, progress: 0, paused: false });
  const [completa, setCompleta] = useState(false);
  const phone = variant === "phone";

  const enviar = (cmd: "pause" | "play" | "goto", stage?: number) =>
    iframeRef.current?.contentWindow?.postMessage({ target, cmd, stage }, window.location.origin);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    let enPantalla = true;
    const mandar = (cmd: "pause" | "play") => iframe.contentWindow?.postMessage({ target, cmd }, window.location.origin);

    const alRecibir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== iframe.contentWindow) return;
      const d = e.data as { source?: string; type?: string } & Partial<Estado>;
      if (d?.source !== target) return;
      // No arranca sola si el usuario ha pedido reducir el movimiento o la ha pausado.
      if (d.type === "ready" && (pausadoPorUsuario.current || !enPantalla)) mandar("pause");
      if (d.type === "state" && typeof d.stage === "number") {
        setEstado({ stage: d.stage, progress: d.progress ?? 0, paused: Boolean(d.paused) });
      }
    };
    window.addEventListener("message", alRecibir);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) pausadoPorUsuario.current = true;

    // Solo se reproduce mientras está en pantalla.
    const observer = new IntersectionObserver(
      ([entrada]) => {
        enPantalla = entrada.isIntersecting;
        if (!enPantalla) mandar("pause");
        else if (!pausadoPorUsuario.current) mandar("play");
      },
      { threshold: 0.35 }
    );
    observer.observe(iframe);

    const alCambiarPantalla = () => setCompleta(document.fullscreenElement === marcoRef.current);
    document.addEventListener("fullscreenchange", alCambiarPantalla);

    return () => {
      window.removeEventListener("message", alRecibir);
      observer.disconnect();
      document.removeEventListener("fullscreenchange", alCambiarPantalla);
    };
  }, [target]);

  const alternar = () => {
    pausadoPorUsuario.current = !estado.paused;
    enviar(estado.paused ? "play" : "pause");
  };

  const irA = (index: number) => {
    pausadoPorUsuario.current = false;
    enviar("goto", index);
  };

  const pantallaCompleta = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else marcoRef.current?.requestFullscreen?.().catch(() => {});
  };

  const reproduciendo = !estado.paused;
  const pantallaLabel = completa
    ? t("Salir de pantalla completa", "Eixir de la pantalla completa", "Exit full screen")
    : t("Ver en pantalla completa", "Veure en pantalla completa", "View full screen");

  const controles = (
    <div className={phone ? "pt-4" : "px-1.5 pt-3 pb-1"}>
      <div className="mb-2.5 flex items-center gap-3">
        <button
          type="button"
          onClick={alternar}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          aria-label={reproduciendo ? t("Pausar demostración", "Pausar la demostració", "Pause demo") : t("Reproducir demostración", "Reproduir la demostració", "Play demo")}
        >
          {reproduciendo ? (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="ml-0.5 h-3.5 w-3.5" fill="currentColor" aria-hidden>
              <path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5Z" />
            </svg>
          )}
        </button>
        <span className="min-w-0 truncate text-[13.5px] text-white" aria-live="polite">
          <span className="mr-2 font-mono text-[11.5px] text-mist-faint">
            {String(estado.stage + 1).padStart(2, "0")}/{String(etapas.length).padStart(2, "0")}
          </span>
          {etapas[estado.stage] && t(etapas[estado.stage].titulo)}
        </span>
        {!phone && (
          <button
            type="button"
            onClick={pantallaCompleta}
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-mist-soft transition hover:bg-white/10 hover:text-white"
            aria-label={pantallaLabel}
            title={pantallaLabel}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
              {completa ? <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" /> : <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />}
            </svg>
          </button>
        )}
      </div>

      <div className="flex gap-1">
        {etapas.map((etapa, i) => {
          const avance = i < estado.stage ? 1 : i === estado.stage ? estado.progress : 0;
          return (
            <button
              key={etapa.titulo.es}
              type="button"
              onClick={() => irA(i)}
              className="group py-1.5"
              style={{ flexGrow: etapa.ms, flexBasis: 0 }}
              aria-label={`${t("Ir a", "Anar a", "Go to")}: ${t(etapa.titulo)}`}
              title={t(etapa.titulo)}
            >
              <span className="block h-1 overflow-hidden rounded-full bg-white/15 transition-colors group-hover:bg-white/30">
                <span
                  className="block h-full origin-left rounded-full bg-accent transition-transform duration-100 ease-linear"
                  style={{ transform: `scaleX(${avance})` }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const iframe = (
    <iframe
      ref={iframeRef}
      src={lang === "es" ? src : `${src}?lang=${lang}`}
      title={title}
      // El teléfono se dibuja sobre fondo transparente, encima del halo de la cabecera.
      className={`block w-full border-0 ${phone ? "aspect-[420/880] bg-transparent" : "aspect-video"}`}
    />
  );

  if (phone) {
    return (
      <figure className="m-0 mx-auto w-full max-w-[300px]">
        {iframe}
        {controles}
        <figcaption className="mt-2 text-center text-[12.5px] text-mist-faint">{caption}</figcaption>
      </figure>
    );
  }

  return (
    <figure className="m-0">
      <div
        ref={marcoRef}
        className="rounded-panel border border-white/10 bg-white/[0.04] p-2 shadow-[0_40px_80px_-40px_rgba(0,0,0,.8)] backdrop-blur-md sm:p-2.5 [&:fullscreen]:flex [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:rounded-none [&:fullscreen]:border-0 [&:fullscreen]:bg-surface-dark [&:fullscreen]:p-6"
      >
        {/* Barra de ventana */}
        <div className="flex items-center gap-3 px-2 pt-1 pb-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          </span>
          <span className="truncate font-mono text-[11.5px] text-mist-soft">{windowLabel}</span>
          <span className="ml-auto flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            {t("app real", "app real", "live app")}
          </span>
        </div>
        <div className="overflow-hidden rounded-[14px] bg-[#05070b] [:fullscreen_&]:mx-auto [:fullscreen_&]:aspect-video [:fullscreen_&]:w-full [:fullscreen_&]:max-w-[calc((100vh-8rem)*16/9)]">
          {iframe}
        </div>
        {controles}
      </div>
      <figcaption className="mt-3 text-center text-[12.5px] text-mist-faint">{caption}</figcaption>
    </figure>
  );
}
