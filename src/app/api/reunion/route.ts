import { NextResponse } from "next/server";
import { bookSlot, getBookingSlots } from "@/lib/odoo-booking";
import { clientIp, hit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { site } from "@/lib/site";
import { defaultLocale, isLocale, translator, type Translate } from "@/lib/i18n";

// Reserva de la reunión de diagnóstico: GET da los huecos libres, POST reserva uno en Odoo.

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 10_000;
const MIN_FILL_MS = 3_000;
const PER_IP = { limit: 5, windowMs: 10 * 60_000 };
// Tope global por si alguien sortea el límite por IP: no se llena la agenda de reservas falsas.
const GLOBAL = { limit: 30, windowMs: 60 * 60_000 };

const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
const phonePattern = /^[+()0-9 .-]+$/;
const datetimePattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:00$/;

const siteHost = new URL(site.url).host;
const isDev = process.env.NODE_ENV === "development";

function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const url = new URL(origin);
    return (
      url.host === siteHost ||
      url.host.endsWith(`.${siteHost}`) ||
      (isDev && (url.hostname === "localhost" || url.hostname === "127.0.0.1"))
    );
  } catch {
    return false;
  }
}

const clean = (value: unknown) => (typeof value === "string" ? value.replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, " ").trim() : "");

const unavailable = (t: Translate) =>
  t(
    `Ahora mismo no podemos consultar la agenda. Llámanos o escríbenos a ${site.email} y te damos cita.`,
    `Ara mateix no podem consultar l'agenda. Telefona'ns o escriu-nos a ${site.email} i et donem cita.`,
    `We can't reach the calendar right now. Call us or email ${site.email} and we'll book you in.`,
  );

export async function GET() {
  try {
    const slots = await getBookingSlots();
    return NextResponse.json({ slots }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[reunion] Error leyendo huecos:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: unavailable(translator(defaultLocale)) }, { status: 502 });
  }
}

export async function POST(request: Request) {
  let t = translator(defaultLocale);
  const fail = (status: number, error: string, extra: Record<string, unknown> = {}) =>
    NextResponse.json({ error, ...extra }, { status });

  if (!allowedOrigin(request)) return fail(403, t("Solicitud no permitida.", "Sol·licitud no permesa.", "Request not allowed."));
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return fail(413, t("Solicitud demasiado grande.", "Sol·licitud massa gran.", "Request too large."));

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return fail(400, t("Faltan datos.", "Falten dades.", "Some details are missing."));
  if (isLocale(body.lang)) t = translator(body.lang);

  // Bots: campo trampa relleno o envío instantáneo. Se responde como si todo fuera bien.
  const elapsed = Number(body.elapsed);
  if (clean(body.website) || !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) return NextResponse.json({ ok: true });

  const ip = clientIp(request);
  if (!hit(`reunion:${ip}`, PER_IP.limit, PER_IP.windowMs) || !hit("reunion", GLOBAL.limit, GLOBAL.windowMs)) {
    return fail(
      429,
      t(
        "Has hecho demasiados intentos. Inténtalo de nuevo en unos minutos o llámanos.",
        "Has fet massa intents. Torna-ho a provar d'ací a uns minuts o telefona'ns.",
        "Too many attempts. Please try again in a few minutes or give us a call.",
      ),
    );
  }

  const captcha = await verifyTurnstile(body["cf-turnstile-response"], ip);
  if (!captcha.ok) {
    return fail(
      400,
      captcha.reason === "missing"
        ? t(
            "Espera a que termine la verificación de seguridad antes de reservar.",
            "Espera que acabe la verificació de seguretat abans de reservar.",
            "Please wait for the security check to finish before booking.",
          )
        : t(
            "No hemos podido comprobar que la reserva la hace una persona. Recarga la página e inténtalo de nuevo.",
            "No hem pogut comprovar que la reserva la fa una persona. Recarrega la pàgina i torna-ho a provar.",
            "We couldn't confirm the booking was made by a person. Please reload the page and try again.",
          ),
    );
  }

  const name = clean(body.name).slice(0, 120);
  const email = clean(body.email).slice(0, 200);
  const phone = clean(body.phone).slice(0, 40);
  const datetime = clean(body.datetime);
  if (!name || !email || !phone || !datetime) return fail(400, t("Faltan campos obligatorios.", "Falten camps obligatoris.", "Some required fields are missing."));
  if (body.privacy !== "on" && body.privacy !== true) {
    return fail(400, t("Debes aceptar la política de privacidad.", "Has d'acceptar la política de privacitat.", "You must accept the privacy policy."));
  }
  if (!emailPattern.test(email)) return fail(400, t("El correo electrónico no es válido.", "El correu electrònic no és vàlid.", "The email address is not valid."));
  if (!phonePattern.test(phone) || phone.replace(/\D/g, "").length < 6) {
    return fail(400, t("El teléfono no es válido.", "El telèfon no és vàlid.", "The phone number is not valid."));
  }

  const taken = () =>
    fail(
      409,
      t(
        "Esa hora acaba de ocuparse. Elige otra, por favor.",
        "Eixa hora s'acaba d'ocupar. Tria'n una altra, per favor.",
        "That time has just been taken. Please choose another one.",
      ),
      { taken: true },
    );

  try {
    // Solo se reservan huecos que Odoo da ahora mismo como libres.
    const slot = datetimePattern.test(datetime) ? (await getBookingSlots({ fresh: true })).find((s) => s.datetime === datetime) : undefined;
    if (!slot) return taken();
    const result = await bookSlot({ datetime, duration: slot.duration, name, email, phone });
    if (result.ok) return NextResponse.json({ ok: true });
    console.error("[reunion] Odoo no aceptó la reserva:", result.reason, result.detail);
    return result.reason === "taken" ? taken() : fail(502, unavailable(t));
  } catch (err) {
    console.error("[reunion] Error reservando:", err instanceof Error ? err.message : err);
    return fail(502, unavailable(t));
  }
}
