"use client";

import Link from "@/components/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import TurnstileWidget, { turnstileEnabled, type TurnstileStatus } from "@/components/turnstile-widget";
import { useLang, useT } from "@/components/lang-provider";
import { trackEvent } from "@/lib/analytics";
import { originForSubmit } from "@/lib/attribution";
import { holidays } from "@/lib/holidays";

// Reserva de la reunión de diagnóstico: día → hora → datos → confirmación.
// Los huecos salen de la agenda de Odoo a través de /api/reunion; la hora es la de Madrid.

type Slot = { datetime: string; duration: number };
type Load = { state: "loading" } | { state: "ready"; slots: Slot[] } | { state: "error"; message: string };
type Send = "idle" | "loading" | "error";

// Tiempo máximo que se espera a que Cloudflare termine la verificación al pulsar «Confirmar».
const CAPTCHA_WAIT_MS = 8_000;

const intlLocale = { es: "es-ES", ca: "ca-ES", en: "en-GB" } as const;

// "2026-12-23 08:00:00" se trata como hora de pared: se formatea en UTC para no moverla de zona.
const asDate = (day: string, time = "12:00") => new Date(`${day}T${time}:00Z`);
const dayOf = (datetime: string) => datetime.slice(0, 10);
const timeOf = (datetime: string) => datetime.slice(11, 16);
const monthKey = (day: string) => day.slice(0, 7);

function ChevronIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

const inputClass =
  "rounded-2xl border border-line bg-surface-alt/60 px-4 py-3.5 text-[15px] text-ink outline-none transition-all duration-300 placeholder:text-ink-faint hover:border-primary-light focus:border-primary focus:bg-white focus:shadow-[0_0_0_4px_rgba(90,169,230,.18)]";

export default function BookingWidget() {
  const t = useT();
  const lang = useLang();
  const locale = intlLocale[lang];

  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [month, setMonth] = useState<string | null>(null);
  const [send, setSend] = useState<Send>("idle");
  const [error, setError] = useState("");
  const [booked, setBooked] = useState<{ slot: Slot; email: string } | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const captchaStatus = useRef<TurnstileStatus>("checking");
  const handleCaptchaStatus = useCallback((next: TurnstileStatus) => {
    captchaStatus.current = next;
  }, []);
  const startedAt = useRef<number | null>(null);
  const formHeading = useRef<HTMLHeadingElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);

  const fetchSlots = useCallback(async () => {
    setLoad({ state: "loading" });
    try {
      const res = await fetch("/api/reunion/", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      setLoad({ state: "ready", slots: data.slots as Slot[] });
    } catch (err) {
      setLoad({
        state: "error",
        message:
          err instanceof Error && err.message
            ? err.message
            : t("No hemos podido cargar la agenda.", "No hem pogut carregar l'agenda.", "We couldn't load the calendar."),
      });
    }
  }, [t]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial de la agenda
    fetchSlots();
  }, [fetchSlots]);

  useEffect(() => {
    if (slot) {
      startedAt.current ??= Date.now();
      formHeading.current?.focus();
    }
  }, [slot]);
  useEffect(() => {
    if (booked) doneHeading.current?.focus();
  }, [booked]);

  const slots = useMemo(() => (load.state === "ready" ? load.slots : []), [load]);
  const byDay = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const s of slots) map.set(dayOf(s.datetime), [...(map.get(dayOf(s.datetime)) ?? []), s]);
    return map;
  }, [slots]);
  const months = useMemo(() => [...new Set([...byDay.keys()].map(monthKey))], [byDay]);
  const firstDay = byDay.keys().next().value as string | undefined;
  const activeDay = day && byDay.has(day) ? day : firstDay ?? null;
  const activeMonth = month && months.includes(month) ? month : activeDay ? monthKey(activeDay) : months[0];

  const fmt = (options: Intl.DateTimeFormatOptions, value: Date) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(value);
  const longDay = (d: string) => fmt({ weekday: "long", day: "numeric", month: "long" }, asDate(d));
  const hours = (s: Slot) => {
    const start = timeOf(s.datetime);
    const end = new Date(asDate(dayOf(s.datetime), start).getTime() + s.duration * 3_600_000).toISOString().slice(11, 16);
    return `${start} – ${end}`;
  };

  // Rejilla del mes (lunes primero), con huecos al principio para cuadrar el día de la semana.
  const grid = useMemo(() => {
    if (!activeMonth) return [];
    const [y, m] = activeMonth.split("-").map(Number);
    const first = new Date(Date.UTC(y, m - 1, 1));
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const offset = (first.getUTCDay() + 6) % 7;
    return [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length: days }, (_, i) => `${activeMonth}-${String(i + 1).padStart(2, "0")}`),
    ];
  }, [activeMonth]);
  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => fmt({ weekday: "narrow" }, asDate(`2024-01-0${i + 1}`))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale],
  );
  const monthIndex = activeMonth ? months.indexOf(activeMonth) : -1;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!slot) return;
    const form = event.currentTarget;
    setSend("loading");
    setError("");
    // Si la verificación de Cloudflare aún se está calculando, se espera a que acabe.
    if (turnstileEnabled()) {
      const hasToken = () => Boolean(new FormData(form).get("cf-turnstile-response"));
      const deadline = Date.now() + CAPTCHA_WAIT_MS;
      while (!hasToken() && captchaStatus.current === "checking" && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
      if (!hasToken()) {
        setSend("error");
        setError(
          captchaStatus.current === "interactive"
            ? t(
                "Marca la casilla de verificación de Cloudflare, encima del botón, y vuelve a pulsar «Confirmar reunión».",
                "Marca la casella de verificació de Cloudflare, damunt del botó, i torna a prémer «Confirmar la reunió».",
                "Tick the Cloudflare verification box above the button, then press “Confirm meeting” again.",
              )
            : t(
                "No se ha podido completar la verificación de seguridad (puede que un bloqueador la impida). Llámanos y te damos cita.",
                "No s'ha pogut completar la verificació de seguretat (pot ser que un bloquejador la impedisca). Telefona'ns i et donem cita.",
                "The security check could not be completed (a blocker may be preventing it). Give us a call and we'll book you in.",
              ),
        );
        return;
      }
    }
    const fields = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch("/api/reunion/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          datetime: slot.datetime,
          lang,
          origin: originForSubmit(),
          elapsed: startedAt.current ? Date.now() - startedAt.current : 0,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.taken) {
          setSlot(null);
          fetchSlots();
        }
        throw new Error(data.error || t("No se pudo reservar.", "No s'ha pogut reservar.", "The booking could not be made."));
      }
      setBooked({ slot, email: String(fields.email ?? "") });
      setSend("idle");
      trackEvent("generate_lead", { form_name: "reunion", page_path: window.location.pathname });
    } catch (err) {
      setSend("error");
      setCaptchaReset((n) => n + 1);
      setError(err instanceof Error ? err.message : t("Ha ocurrido un error inesperado.", "Hi ha hagut un error inesperat.", "An unexpected error occurred."));
    }
  }

  // ── Reserva hecha ──
  if (booked) {
    return (
      <div role="status" className="pop-in flex flex-col items-center px-2 py-8 text-center sm:py-12">
        <span className="icon-tile mb-6" aria-hidden>
          <CheckIcon />
        </span>
        <h2 ref={doneHeading} tabIndex={-1} className="text-[26px] leading-tight text-ink outline-none sm:text-[30px]">
          {t("Reunión reservada", "Reunió reservada", "Meeting booked")}
        </h2>
        <p className="mt-3 text-[17px] font-semibold text-primary first-letter:uppercase">
          {longDay(dayOf(booked.slot.datetime))}, <span className="tabular-nums">{hours(booked.slot)}</span>
        </p>
        <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-soft">
          {t(
            `Te hemos enviado la invitación a ${booked.email}. Si necesitas cambiarla, responde a ese correo o llámanos.`,
            `T'hem enviat la invitació a ${booked.email}. Si necessites canviar-la, respon eixe correu o telefona'ns.`,
            `We've sent the invitation to ${booked.email}. If you need to change it, reply to that email or give us a call.`,
          )}
        </p>
        <Link href="/" className="mt-8 text-sm font-semibold text-primary underline-offset-4 hover:underline">
          {t("Volver al inicio", "Tornar a l'inici", "Back to the homepage")}
        </Link>
      </div>
    );
  }

  // ── Paso 2: datos de contacto ──
  if (slot) {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/30 bg-accent-pale/70 px-4 py-3.5">
          <div>
            <h2 ref={formHeading} tabIndex={-1} className="text-[15px] font-semibold text-ink outline-none first-letter:uppercase">
              {longDay(dayOf(slot.datetime))}
            </h2>
            <p className="text-sm text-ink-soft tabular-nums">{hours(slot)}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSlot(null);
              setSend("idle");
              setError("");
            }}
            className="rounded-full px-3 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-white hover:text-accent-strong"
          >
            {t("Cambiar hora", "Canviar l'hora", "Change time")}
          </button>
        </div>

        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            {t("No rellenes este campo", "Deixa este camp en blanc", "Leave this field blank")}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <Field label={t("Nombre y apellidos", "Nom i cognoms", "Full name")} name="name" autoComplete="name" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t("Correo electrónico", "Correu electrònic", "Email")} name="email" type="email" autoComplete="email" />
          <Field label={t("Teléfono", "Telèfon", "Phone")} name="phone" type="tel" autoComplete="tel" />
        </div>
        <Field label={t("Empresa", "Empresa", "Company")} name="company" autoComplete="organization" optional />
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          <span>
            {t("¿De qué te gustaría hablar?", "De què t'agradaria parlar?", "What would you like to talk about?")}
            <span className="font-normal text-ink-faint"> · {t("opcional", "opcional", "optional")}</span>
          </span>
          <textarea
            name="topic"
            rows={3}
            maxLength={2000}
            placeholder={t(
              "Por ejemplo: queremos dejar las hojas de cálculo y llevar ventas y facturas en un solo sitio.",
              "Per exemple: volem deixar els fulls de càlcul i portar vendes i factures en un sol lloc.",
              "For example: we want to move off spreadsheets and run sales and invoices in one place.",
            )}
            className={`${inputClass} resize-y`}
          />
        </label>

        <label className="flex items-start gap-3 text-[13.5px] leading-snug text-ink-soft">
          <input type="checkbox" name="privacy" required className="mt-0.5 h-4 w-4 shrink-0 accent-primary" />
          <span>
            {t("He leído y acepto la ", "He llegit i accepte la ", "I have read and accept the ")}
            <Link href="/politica-de-privacidad" target="_blank" className="font-medium text-primary underline underline-offset-2 hover:no-underline">
              {t("política de privacidad", "política de privacitat", "privacy policy")}
              <span className="sr-only">{t(" (se abre en una pestaña nueva)", " (s'obri en una pestanya nova)", " (opens in a new tab)")}</span>
            </Link>
            .
          </span>
        </label>

        <TurnstileWidget lang={lang} resetKey={captchaReset} onStatus={handleCaptchaStatus} />

        <p role="alert" className="text-sm font-medium text-red-700 empty:hidden">
          {send === "error" ? error : ""}
        </p>

        <button type="submit" disabled={send === "loading"} className="btn btn-primary mt-1 w-full disabled:opacity-60 sm:w-auto sm:self-start">
          {send === "loading" ? t("Reservando…", "Reservant…", "Booking…") : t("Confirmar reunión", "Confirmar la reunió", "Confirm meeting")}
        </button>
      </form>
    );
  }

  // ── Paso 1: día y hora ──
  if (load.state === "error") {
    return (
      <div className="flex flex-col items-start gap-4 py-6">
        <p role="alert" className="text-[15px] leading-relaxed text-ink">
          {load.message}
        </p>
        <button type="button" onClick={fetchSlots} className="btn btn-primary">
          {t("Volver a intentarlo", "Tornar-ho a provar", "Try again")}
        </button>
      </div>
    );
  }

  const loading = load.state === "loading";
  const holidayLabel = t("Festivo", "Festiu", "Public holiday");
  const daySlots = activeDay ? byDay.get(activeDay) ?? [] : [];

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_15rem] md:gap-10" aria-busy={loading}>
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-ink first-letter:uppercase">
            {activeMonth ? fmt({ month: "long", year: "numeric" }, asDate(`${activeMonth}-15`)) : "\u00a0"}
          </h2>
          {months.length > 1 && (
            <div className="flex gap-1">
              {(["left", "right"] as const).map((dir) => {
                const target = months[monthIndex + (dir === "left" ? -1 : 1)];
                return (
                  <button
                    key={dir}
                    type="button"
                    disabled={!target}
                    onClick={() => target && setMonth(target)}
                    aria-label={dir === "left" ? t("Mes anterior", "Mes anterior", "Previous month") : t("Mes siguiente", "Mes següent", "Next month")}
                    className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink transition-colors hover:border-primary-light hover:text-primary disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ChevronIcon dir={dir} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label={t("Días disponibles", "Dies disponibles", "Available days")}>
          {weekdays.map((w, i) => (
            <span key={i} className="pb-2 text-[11.5px] font-bold tracking-[0.12em] text-ink-faint uppercase" aria-hidden>
              {w}
            </span>
          ))}
          {loading
            ? Array.from({ length: 35 }, (_, i) => <span key={i} className="aspect-square animate-pulse rounded-xl bg-surface-alt" />)
            : grid.map((d, i) => {
                if (!d) return <span key={`pad-${i}`} />;
                const available = byDay.has(d);
                const selected = d === activeDay;
                const holiday = holidays.get(d);
                const label = holiday ? `${longDay(d)}: ${holidayLabel} (${holiday})` : longDay(d);
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={!available}
                    aria-pressed={selected}
                    aria-label={label}
                    title={holiday ? `${holidayLabel}: ${holiday}` : undefined}
                    onClick={() => setDay(d)}
                    className={`relative grid aspect-square place-items-center rounded-xl text-[14.5px] tabular-nums transition-all duration-200 ${
                      selected
                        ? "bg-gradient-to-b from-[#3478b6] to-accent-strong font-semibold text-white shadow-[0_10px_24px_-12px_rgba(42,107,165,.9)]"
                        : available
                          ? "bg-primary-pale font-semibold text-primary hover:bg-accent-pale hover:text-accent-strong active:scale-95"
                          : holiday
                            ? "cursor-help bg-red-50 font-semibold text-red-600 disabled:pointer-events-auto"
                            : "text-ink-faint/70"
                    }`}
                  >
                    {Number(d.slice(8))}
                    {holiday && <span className="absolute bottom-[18%] h-1 w-1 rounded-full bg-red-500" aria-hidden />}
                  </button>
                );
              })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-ink-soft">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-[4px] bg-primary-pale ring-1 ring-primary-light/60" aria-hidden />
            {t("Con horas libres", "Amb hores lliures", "Free times")}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-[4px] bg-red-50 ring-1 ring-red-300" aria-hidden />
            {holidayLabel}
          </span>
          <span>{t("Horario peninsular de España (Madrid).", "Horari peninsular d'Espanya (Madrid).", "Spain mainland time (Madrid).")}</span>
        </div>
      </div>

      <div className="md:border-l md:border-line md:pl-10">
        <h3 className="mb-4 text-[15px] font-semibold text-ink first-letter:uppercase">
          {loading ? "\u00a0" : activeDay ? longDay(activeDay) : t("Sin horas libres", "Sense hores lliures", "No free times")}
        </h3>
        {!loading && !activeDay && (
          <p className="text-[14.5px] leading-relaxed text-ink-soft">
            {t(
              "No quedan horas libres en los próximos días. Llámanos o escríbenos y buscamos un hueco.",
              "No queden hores lliures en els pròxims dies. Telefona'ns o escriu-nos i busquem un forat.",
              "There are no free times in the coming days. Call or email us and we'll find a slot.",
            )}
          </p>
        )}
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-2">
          {loading
            ? Array.from({ length: 6 }, (_, i) => (
                <li key={i}>
                  <span className="block h-11 animate-pulse rounded-xl bg-surface-alt" />
                </li>
              ))
            : daySlots.map((s) => (
                <li key={s.datetime}>
                  <button
                    type="button"
                    onClick={() => setSlot(s)}
                    className="w-full rounded-xl border border-line bg-white py-2.5 text-[14.5px] font-semibold text-ink tabular-nums transition-all duration-200 hover:border-primary hover:bg-primary-pale hover:text-primary active:scale-[.97]"
                  >
                    {timeOf(s.datetime)}
                  </button>
                </li>
              ))}
        </ul>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  optional = false,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  optional?: boolean;
}) {
  const t = useT();
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
      <span>
        {label}
        {optional ? (
          <span className="font-normal text-ink-faint"> · {t("opcional", "opcional", "optional")}</span>
        ) : (
          <span className="text-accent-strong" aria-hidden>
            {" "}
            *
          </span>
        )}
      </span>
      <input type={type} name={name} required={!optional} autoComplete={autoComplete} className={inputClass} />
    </label>
  );
}
