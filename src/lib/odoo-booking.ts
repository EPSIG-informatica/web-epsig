import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Reserva de la reunión de diagnóstico en la agenda de Odoo (módulo Citas), sin que el visitante
// salga de la web. Se usan los mismos puntos públicos que la página de reservas de Odoo:
//  - /appointment/<id>/get_availability_data → huecos libres (ya descuenta la agenda de Nando,
//    su horario laboral y las citas que tenga sincronizadas desde Outlook / Google).
//  - /appointment/<id>/info + /submit → el formulario de reserva. Odoo crea el evento, genera el
//    enlace de Google Meet y envía la invitación y los recordatorios, igual que si se reservara allí.
// No necesita clave de API: basta el enlace de invitación de la cita (la cita no está publicada).
// Si se cambia la cita en Odoo (otra persona, otra duración...), revisa estas variables.

const BASE = (process.env.ODOO_URL || "https://epsig-consultores.odoo.com").replace(/\/+$/, "").replace(/\/odoo$/, "");
const TYPE_ID = Number(process.env.ODOO_BOOKING_TYPE_ID || 4);
const STAFF_USER_ID = Number(process.env.ODOO_BOOKING_STAFF_ID || 2);
const INVITE_TOKEN = process.env.ODOO_BOOKING_INVITE_TOKEN || "51dfa418466d419f84046fcb34dc1da7";
/** Preguntas de la cita en Odoo (campos question_<id> del formulario): teléfono, empresa y motivo. */
const PHONE_QUESTION_ID = Number(process.env.ODOO_BOOKING_PHONE_QUESTION_ID || 1);
const COMPANY_QUESTION_ID = Number(process.env.ODOO_BOOKING_COMPANY_QUESTION_ID || 2);
const TOPIC_QUESTION_ID = Number(process.env.ODOO_BOOKING_TOPIC_QUESTION_ID || 3);
export const BOOKING_TZ = "Europe/Madrid";
const TIMEOUT_MS = 15_000;

const filterParams = () =>
  new URLSearchParams({
    invite_token: INVITE_TOKEN,
    filter_appointment_type_ids: `[${TYPE_ID}]`,
    filter_staff_user_ids: `[${STAFF_USER_ID}]`,
  });

export type BookingSlot = {
  /** Fecha y hora local de Madrid, tal como la usa Odoo: "2026-12-23 08:00:00". */
  datetime: string;
  /** Duración en horas. */
  duration: number;
};

type OdooDay = { day: string; slots: { datetime: string; slot_duration: number; staff_user_id: number }[] };
type OdooAvailability = { slots?: { weeks: OdooDay[][] }[] };

// Horas ya reservadas desde la web. Odoo puede seguir dando una hora como libre justo después
// de reservarla (hasta que la cita se sincroniza con el calendario de Outlook), así que se
// apuntan aquí para no ofrecerlas ni aceptarlas dos veces. Se guardan en disco para que no se
// pierdan al reiniciar la aplicación.
const BOOKED_FILE = path.join(process.cwd(), ".data", "reservas-web.json");
let booked: Set<string> | undefined;

async function bookedSlots() {
  if (!booked) {
    try {
      booked = new Set(JSON.parse(await readFile(BOOKED_FILE, "utf8")) as string[]);
    } catch {
      booked = new Set();
    }
  }
  // Fuera las horas pasadas ("AAAA-MM-DD HH:MM:SS" se ordena como texto).
  const now = new Date().toLocaleString("sv-SE", { timeZone: BOOKING_TZ });
  for (const datetime of booked) if (datetime < now) booked.delete(datetime);
  return booked;
}

async function rememberBooked(datetime: string) {
  const set = await bookedSlots();
  set.add(datetime);
  try {
    await mkdir(path.dirname(BOOKED_FILE), { recursive: true });
    await writeFile(BOOKED_FILE, JSON.stringify([...set]));
  } catch (error) {
    console.error("[reunion] No se pudo guardar la hora reservada:", error instanceof Error ? error.message : error);
  }
}

let cache: { at: number; slots: BookingSlot[] } | undefined;
const CACHE_MS = 30_000;

/** Huecos libres de los próximos días, ordenados. Se cachean unos segundos. */
export async function getBookingSlots({ fresh = false } = {}): Promise<BookingSlot[]> {
  const taken = await bookedSlots();
  if (!fresh && cache && Date.now() - cache.at < CACHE_MS) return cache.slots.filter((s) => !taken.has(s.datetime));
  const res = await fetch(`${BASE}/appointment/${TYPE_ID}/get_availability_data`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: `tz=${BOOKING_TZ}` },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "call",
      params: { ...Object.fromEntries(filterParams()), timezone: BOOKING_TZ },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as { result?: OdooAvailability; error?: { data?: { message?: string } } } | null;
  if (!res.ok || !json?.result) {
    throw new Error(`Odoo: no se pudieron leer los huecos (${res.status}) ${json?.error?.data?.message ?? ""}`.trim());
  }
  const seen = new Set<string>();
  const slots: BookingSlot[] = [];
  for (const month of json.result.slots ?? []) {
    for (const week of month.weeks) {
      for (const day of week) {
        for (const slot of day.slots) {
          if (slot.staff_user_id !== STAFF_USER_ID || seen.has(slot.datetime)) continue;
          seen.add(slot.datetime);
          slots.push({ datetime: slot.datetime, duration: Number(slot.slot_duration) || 1 });
        }
      }
    }
  }
  slots.sort((a, b) => a.datetime.localeCompare(b.datetime));
  cache = { at: Date.now(), slots };
  return slots.filter((s) => !taken.has(s.datetime));
}

export type BookingInput = {
  datetime: string;
  duration: number;
  name: string;
  email: string;
  phone: string;
  company?: string;
  topic?: string;
};
/** `eventToken`: token de la cita creada en Odoo (el de /calendar/view/<token>). */
export type BookingResult = { ok: true; eventToken?: string } | { ok: false; reason: "taken" | "error"; detail?: string };

// Cookies de la respuesta ("session_id=...; Path=/; ..." → "session_id=...").
function cookiesFrom(res: Response) {
  return res.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

/** Reserva el hueco en Odoo con el mismo formulario que su página de citas. */
export async function bookSlot(input: BookingInput): Promise<BookingResult> {
  const slotParams = filterParams();
  slotParams.set("allday", "0");
  slotParams.set("date_time", input.datetime);
  slotParams.set("duration", input.duration.toFixed(1));
  slotParams.set("staff_user_id", String(STAFF_USER_ID));

  // 1. Formulario de datos: da la sesión y el token CSRF con los que Odoo acepta el envío.
  const info = await fetch(`${BASE}/appointment/${TYPE_ID}/info?${slotParams}`, {
    headers: { Cookie: `tz=${BOOKING_TZ}` },
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  const html = info.status === 200 ? await info.text() : "";
  const csrf = html.match(/name="csrf_token"\s+value="([^"]+)"/)?.[1];
  const action = html.match(/<form[^>]*appointment_submit_form[^>]*action="([^"]+)"/)?.[1]?.replace(/&amp;/g, "&");
  if (!csrf || !action) {
    // Odoo devuelve otra página (o redirige) si el hueco ya no existe.
    return { ok: false, reason: "taken", detail: `info ${info.status}` };
  }

  // 2. Envío del formulario.
  const form = new URLSearchParams({
    csrf_token: csrf,
    datetime_str: input.datetime,
    duration_str: input.duration.toFixed(1),
    available_resource_ids: "",
    asked_capacity: "1",
    name: input.name,
    email: input.email,
    [`question_${PHONE_QUESTION_ID}`]: input.phone,
    [`question_${COMPANY_QUESTION_ID}`]: input.company ?? "",
    [`question_${TOPIC_QUESTION_ID}`]: input.topic ?? "",
  });
  const submit = await fetch(new URL(action, BASE), {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: [`tz=${BOOKING_TZ}`, cookiesFrom(info)].filter(Boolean).join("; "),
      Referer: `${BASE}/appointment/${TYPE_ID}/info?${slotParams}`,
    },
    body: form,
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  const location = submit.headers.get("location") ?? "";
  cache = undefined;
  // Reserva hecha: Odoo redirige a la ficha de la cita (/calendar/view/<token>).
  if (submit.status >= 300 && submit.status < 400 && location.includes("/calendar/view/")) {
    await rememberBooked(input.datetime);
    return { ok: true, eventToken: location.match(/\/calendar\/view\/([\w-]+)/)?.[1] };
  }
  // Hueco ocupado entre medias: Odoo vuelve a la página de la cita con un estado de error.
  if (location.includes("state=failed")) return { ok: false, reason: "taken", detail: location };
  return { ok: false, reason: "error", detail: `submit ${submit.status} ${location}` };
}
