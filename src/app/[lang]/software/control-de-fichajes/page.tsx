import Link from "@/components/link";
import type { Metadata } from "next";
import { BOOKING_PATH } from "@/lib/booking";
import Breadcrumbs from "@/components/breadcrumbs";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import TiltCard from "@/components/tilt-card";
import CtaBand from "@/components/sections/cta-band";
import SplitText, { type Segment } from "@/components/split-text";
import Icon from "@/components/icons";
import { EptimeAppDemo, EptimePanelDemo } from "@/components/software/eptime-demo";
import { getT, pageMetadata } from "@/lib/i18n-server";
import HeroBackdrop from "@/components/hero-backdrop";
import type { Localized } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata("/software/control-de-fichajes", {
    title: t("EpTime: app de control de fichajes y registro de jornada", "EpTime: app de control de fitxatges i registre de jornada", "EpTime: time tracking and clock-in app"),
    description: t(
      "EpTime: ficha entrada, pausas y salida con un toque desde la app o la web, en el móvil o en el ordenador, y un panel para ver quién trabaja, aprobar vacaciones y ausencias, corregir fichajes con historial y exportar las horas a Odoo.",
      "EpTime: fitxa entrada, pauses i eixida amb un toc des de l'app o la web, en el mòbil o en l'ordinador, i un panell per a veure qui treballa, aprovar vacances i absències, corregir fitxatges amb historial i exportar les hores a Odoo.",
      "EpTime: clock in, take breaks and clock out with one tap from the app or the web, on your phone or your computer, plus a dashboard to see who's working, approve holidays and time off, correct records with full history and export hours to Odoo.",
    ),
  });
}

type Item = { title: Localized; body: Localized };

const features: (Item & { icon: string })[] = [
  {
    icon: "devices",
    title: { es: "App o web, móvil u ordenador", ca: "App o web, mòbil o ordinador", en: "App or web, phone or computer" },
    body: {
      es: "Entrada, pausa y salida en un toque, desde la app Android o desde el navegador, en el móvil, la tablet o el PC. La misma cuenta y las mismas horas en todos.",
      ca: "Entrada, pausa i eixida en un toc, des de l'app Android o des del navegador, en el mòbil, la tauleta o el PC. El mateix compte i les mateixes hores en tots.",
      en: "Clock in, break and clock out with one tap, from the Android app or the browser, on a phone, tablet or PC. Same account and same hours everywhere.",
    },
  },
  {
    icon: "pin",
    title: { es: "Ubicación solo al fichar", ca: "Ubicació només en fitxar", en: "Location only when clocking" },
    body: {
      es: "Se guarda dónde se ficha en ese momento, nunca en segundo plano. Cada empresa decide si la activa.",
      ca: "Es guarda on es fitxa en eixe moment, mai en segon pla. Cada empresa decideix si l'activa.",
      en: "It records where someone clocks in at that moment, never in the background. Each company decides whether to turn it on.",
    },
  },
  {
    icon: "clock",
    title: { es: "Tus horas, día a día", ca: "Les teues hores, dia a dia", en: "Your hours, day by day" },
    body: {
      es: "Cada trabajador ve lo que ha trabajado hoy y esta semana, y su historial con las horas trabajadas, las previstas y la diferencia.",
      ca: "Cada treballador veu el que ha treballat hui i esta setmana, i el seu historial amb les hores treballades, les previstes i la diferència.",
      en: "Each person sees what they've worked today and this week, plus their history with hours worked, hours planned and the difference.",
    },
  },
  {
    icon: "calendar",
    title: { es: "Vacaciones y ausencias", ca: "Vacances i absències", en: "Holidays and time off" },
    body: {
      es: "Cada persona pide sus días desde el móvil, adjunta el justificante con una foto y ve cuántas vacaciones le quedan.",
      ca: "Cada persona demana els seus dies des del mòbil, adjunta el justificant amb una foto i veu quantes vacances li queden.",
      en: "Everyone requests their days from their phone, attaches a note with a photo and sees how many holidays they have left.",
    },
  },
  {
    icon: "bell",
    title: { es: "Horarios y avisos", ca: "Horaris i avisos", en: "Schedules and reminders" },
    body: {
      es: "El horario de los próximos días en la app, peticiones de cambio y un aviso si a alguien se le olvida fichar.",
      ca: "L'horari dels pròxims dies en l'app, peticions de canvi i un avís si a algú se li oblida fitxar.",
      en: "Upcoming shifts in the app, change requests and a reminder if someone forgets to clock in.",
    },
  },
  {
    icon: "history",
    title: { es: "Nada se borra", ca: "Res no s'esborra", en: "Nothing gets deleted" },
    body: {
      es: "Las correcciones quedan con su motivo y el fichaje original en el historial. Datos de fiar para el registro de jornada.",
      ca: "Les correccions queden amb el seu motiu i el fitxatge original en l'historial. Dades fiables per al registre de jornada.",
      en: "Corrections keep their reason and the original record stays in the history. Reliable data for working-time records.",
    },
  },
];

const panelPoints: (Item & { n: string })[] = [
  {
    n: "01",
    title: { es: "Quién trabaja ahora", ca: "Qui treballa ara", en: "Who's working now" },
    body: {
      es: "Quién está trabajando, en pausa o sin fichar, y desde dónde. Se actualiza solo.",
      ca: "Qui està treballant, en pausa o sense fitxar, i des d'on. S'actualitza sol.",
      en: "Who's working, on a break or not clocked in, and from where. It updates by itself.",
    },
  },
  {
    n: "02",
    title: { es: "Aprobar en un clic", ca: "Aprovar amb un clic", en: "Approve in one click" },
    body: {
      es: "Vacaciones, ausencias y cambios de horario pendientes, con el justificante a mano y la opción de deshacer.",
      ca: "Vacances, absències i canvis d'horari pendents, amb el justificant a mà i l'opció de desfer.",
      en: "Pending holidays, time off and schedule changes, with the supporting note to hand and an undo option.",
    },
  },
  {
    n: "03",
    title: { es: "Corregir con historial", ca: "Corregir amb historial", en: "Correct with history" },
    body: {
      es: "Una salida olvidada se corrige con su motivo, que queda en el historial junto a quién hizo el cambio.",
      ca: "Una eixida oblidada es corregeix amb el seu motiu, que queda en l'historial junt amb qui va fer el canvi.",
      en: "A forgotten clock-out is corrected with a reason, kept in the history along with who made the change.",
    },
  },
  {
    n: "04",
    title: { es: "Informes listos para Odoo", ca: "Informes preparats per a Odoo", en: "Reports ready for Odoo" },
    body: {
      es: "Horas trabajadas y previstas por persona y mes, y un Excel con asistencias y ausencias para importar en Odoo.",
      ca: "Hores treballades i previstes per persona i mes, i un Excel amb assistències i absències per a importar en Odoo.",
      en: "Hours worked and planned per person and month, plus an Excel file with attendance and time off to import into Odoo.",
    },
  },
];

export default async function ControlDeFichajesPage() {
  const t = await getT();
  return (
    <>
      <header className="relative overflow-hidden bg-surface-dark pt-20 text-white sm:pt-24">
        <HeroBackdrop />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 pb-20 sm:px-6 sm:pb-28 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div>
            <div className="hero-in" style={{ "--d": "0ms" } as React.CSSProperties}>
              <Breadcrumbs path="/software/control-de-fichajes" align="left" className="mb-6" />
            </div>
            <div className="hero-in" style={{ "--d": "80ms" } as React.CSSProperties}>
              <div className="eyebrow eyebrow-dark">
                EpTime
              </div>
            </div>
            <SplitText
              as="h1"
              trigger="load"
              delay={160}
              text={t<Segment[]>(
                ["Tu equipo ficha en un toque.", { text: "Tú lo ves al momento.", className: "text-shine" }],
                ["El teu equip fitxa en un toc.", { text: "Tu ho veus al moment.", className: "text-shine" }],
                ["Your team clocks in with one tap.", { text: "You see it instantly.", className: "text-shine" }],
              )}
              className="mt-6 mb-6 text-[36px] leading-[1.05] text-white sm:text-[50px] lg:text-[54px]"
            />
            <p
              className="hero-in mb-9 max-w-[50ch] text-[16px] leading-relaxed text-mist-soft sm:text-[17.5px]"
              style={{ "--d": "480ms" } as React.CSSProperties}
            >
              {t(
                "EpTime es nuestra app de control de fichajes: cada persona ficha donde le toque trabajar, desde la app o la web, en el móvil o en el ordenador, y la administración ve las horas, aprueba vacaciones y saca los informes desde un panel.",
                "EpTime és la nostra app de control de fitxatges: cada persona fitxa on li toque treballar, des de l'app o la web, en el mòbil o en l'ordinador, i l'administració veu les hores, aprova vacances i trau els informes des d'un panell.",
                "EpTime is our time-tracking app: everyone clocks in wherever they're working, from the app or the web, on their phone or their computer, while the office sees the hours, approves holidays and pulls reports from a single dashboard.",
              )}
            </p>
            <div className="hero-in flex flex-wrap gap-3" style={{ "--d": "600ms" } as React.CSSProperties}>
              <Link href={BOOKING_PATH} data-magnetic className="btn btn-primary">
                {t("Solicita una demo", "Sol·licita una demo", "Request a demo")}
              </Link>
              <a href="#panel" data-magnetic className="btn btn-ghost">
                {t("Ver el panel ↓", "Veure el panell ↓", "See the dashboard ↓")}
              </a>
            </div>
          </div>

          {/* App del trabajador dentro de un teléfono (vertical), con halo de luz detrás. */}
          <div className="hero-in relative min-w-0" style={{ "--d": "320ms" } as React.CSSProperties}>
            <div
              className="pointer-events-none absolute inset-x-0 top-[10%] bottom-[20%] rounded-full opacity-80 blur-3xl"
              style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(61,143,224,.5), rgba(42,107,165,.14) 55%, transparent 75%)" }}
              aria-hidden
            />
            <div className="relative">
              <EptimeAppDemo />
            </div>
          </div>
        </div>
      </header>

      <section id="funciones" className="relative scroll-mt-20 overflow-hidden bg-surface py-28 sm:py-36">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(rgba(42,107,165,.12) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage: "radial-gradient(ellipse 70% 50% at 50% 0%, black, transparent 75%)",
          }}
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
          <SectionHeading
            eyebrow={t("App del trabajador", "App del treballador", "Staff app")}
            title={t("Para fichar donde lo necesites", "Per a fitxar on ho necessites", "Clock in wherever you need to")}
            body={t(
              "En la oficina, en casa, en la tienda o de visita con un cliente: la app para Android y la versión web en el navegador hacen lo mismo, en el móvil o en el ordenador.",
              "En l'oficina, en casa, en la botiga o de visita amb un client: l'app per a Android i la versió web en el navegador fan el mateix, en el mòbil o en l'ordinador.",
              "In the office, at home, in the shop or visiting a client: the Android app and the web version in the browser do the same, on a phone or a computer.",
            )}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Reveal key={feature.title.es} className="h-full" delay={(index % 3) * 0.1}>
                <TiltCard className="card-light group h-full p-6 sm:p-7">
                  <div className="mb-6 flex items-center justify-between">
                    <span className="icon-tile transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" aria-hidden>
                      <Glyph name={feature.icon} />
                    </span>
                    <span className="font-mono text-[12px] text-ink-faint" aria-hidden>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mb-2 text-[17.5px] text-ink">{t(feature.title)}</h3>
                  <p className="text-[14px] leading-relaxed text-ink-soft">{t(feature.body)}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="panel" className="relative scroll-mt-20 overflow-hidden bg-night py-28 text-white sm:py-36">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] max-w-[160%] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(ellipse, rgba(42,107,165,.3), transparent 65%)" }}
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
          <SectionHeading
            eyebrow={t("Panel de administración", "Panell d'administració", "Admin dashboard")}
            title={t("Quién trabaja, cuántas horas y qué falta por aprobar", "Qui treballa, quantes hores i què falta per aprovar", "Who's working, how many hours, and what needs approving")}
            body={t(
              "Lo que cada persona ficha, desde la app o desde la web, aparece al momento en el panel. Y el panel también se abre en el ordenador o en el móvil.",
              "El que cada persona fitxa, des de l'app o des de la web, apareix al moment en el panell. I el panell també s'obri en l'ordinador o en el mòbil.",
              "Whatever anyone clocks, in the app or on the web, shows up on the dashboard straight away. And the dashboard opens on your computer or your phone too.",
            )}
            dark
          />
          <Reveal direction="scale" delay={0.05}>
            <div className="relative mx-auto max-w-5xl">
              <div
                className="pointer-events-none absolute -inset-6 rounded-[40px] opacity-70 blur-3xl sm:-inset-10"
                style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(61,143,224,.4), rgba(42,107,165,.1) 55%, transparent 75%)" }}
                aria-hidden
              />
              <div className="relative">
                <EptimePanelDemo />
              </div>
            </div>
          </Reveal>
          <ol className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {panelPoints.map((point, index) => (
              <li key={point.n} className="h-full">
                <Reveal className="h-full" delay={0.1 + index * 0.1}>
                  <div className="glass card-spotlight h-full rounded-panel p-6">
                    <span className="font-mono text-[12px] text-accent">{point.n}</span>
                    <h3 className="mt-3 mb-2 text-[17px] text-white">{t(point.title)}</h3>
                    <p className="text-[14px] leading-relaxed text-mist-soft">{t(point.body)}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand
        title={t("¿Lo probamos con tu equipo?", "El provem amb el teu equip?", "Shall we try it with your team?")}
        body={t(
          "Te damos de alta tu empresa, tus trabajadores y sus horarios, y en unos días tu equipo ya ficha desde el móvil o el ordenador.",
          "Donem d'alta la teua empresa, els teus treballadors i els seus horaris, i en uns dies el teu equip ja fitxa des del mòbil o l'ordinador.",
          "We set up your company, your staff and their schedules, and within a few days your team is clocking in from their phones or computers.",
        )}
        ctaLabel={t("Solicitar una demo", "Sol·licitar una demo", "Request a demo")}
      />
    </>
  );
}

// Iconos propios de esta página (el resto viene del juego común de `Icon`).
const localGlyphs: Record<string, React.ReactNode> = {
  devices: (
    <>
      <rect x="2.5" y="4.5" width="14" height="10" rx="1.5" />
      <path d="M6 18.5h6.5M9.5 14.5v4" />
      <rect x="15.5" y="9" width="6" height="11" rx="1.5" />
      <path d="M18 17.5h1" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M4 9.5h16M8.5 3v4M15.5 3v4M8 13h2M12 13h2M8 16.5h2" />
    </>
  ),
  bell: <path d="M6.5 9a5.5 5.5 0 0 1 11 0c0 6 2.5 7.5 2.5 7.5H4s2.5-1.5 2.5-7.5M10.3 20a1.9 1.9 0 0 0 3.4 0" />,
  history: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
      <path d="M3.5 3.5v5h5M12 8v4l3 1.8" />
    </>
  ),
};

function Glyph({ name }: { name: string }) {
  const local = localGlyphs[name];
  if (!local) return <Icon name={name} className="h-5 w-5" />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
      {local}
    </svg>
  );
}
