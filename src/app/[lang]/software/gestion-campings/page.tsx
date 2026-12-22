import type { Metadata } from "next";
import { BOOKING_URL } from "@/lib/booking";
import Breadcrumbs from "@/components/breadcrumbs";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import TiltCard from "@/components/tilt-card";
import CtaBand from "@/components/sections/cta-band";
import SplitText, { type Segment } from "@/components/split-text";
import Icon from "@/components/icons";
import LoopVideo from "@/components/loop-video";
import Faq from "@/components/faq";
import Link from "@/components/link";
import { SoftwareSchema } from "@/components/structured-data";
import CampingAppVideo from "@/components/software/camping-app-video";
import { getT, pageMetadata } from "@/lib/i18n-server";
import HeroBackdrop from "@/components/hero-backdrop";
import type { Localized } from "@/lib/i18n";

const description = [
  "Programa para gestionar tu camping: check-in, clientes, parcelas, luz por kWh, cobros e informes de caja en un solo panel. Mira el vídeo y pide una demo.",
  "Programa per a gestionar el teu càmping: check-in, clients, parcel·les, llum per kWh, cobraments i caixa en un sol panell. Mira el vídeo i demana una demo.",
  "Run your campsite from one dashboard: check-in, guests, pitches, electricity by kWh, payments and cash reports. Watch the video and request a demo.",
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata("/software/gestion-campings", {
    title: t("Software de gestión de campings y parcelas", "Programari de gestió de càmpings i parcel·les", "Campsite Management Software"),
    description: t(...description),
    image: { url: "/compartir/software-gestion-campings.jpg", alt: t("Panel de parcelas del software de gestión de campings", "Panell de parcel·les del programari de gestió de càmpings", "Pitch dashboard of the campsite management software") },
  });
}

type Item = { title: Localized; body: Localized };

const features: (Item & { code: string })[] = [
  {
    code: "IN",
    title: { es: "Check-in en segundos", ca: "Check-in en segons", en: "Check-in in seconds" },
    body: {
      es: "Registra la llegada, asigna la parcela y deja la estancia lista en un par de clics, aunque haya cola en recepción.",
      ca: "Registra l'arribada, assigna la parcel·la i deixa l'estada preparada en un parell de clics, encara que hi haja cua en recepció.",
      en: "Record the arrival, assign the pitch and have the stay ready in a couple of clicks, even with a queue at reception.",
    },
  },
  {
    code: "CL",
    title: { es: "Ficha de clientes", ca: "Fitxa de clients", en: "Guest records" },
    body: {
      es: "Datos de contacto, matrícula, estancias anteriores y consumos de cada cliente. Lo encuentras por nombre o por matrícula.",
      ca: "Dades de contacte, matrícula, estades anteriors i consums de cada client. El trobes per nom o per matrícula.",
      en: "Contact details, number plate, previous stays and consumption for every guest. Find them by name or by plate.",
    },
  },
  {
    code: "kW",
    title: { es: "Electricidad por parcela", ca: "Electricitat per parcel·la", en: "Electricity per pitch" },
    body: {
      es: "Sabes qué parcela está conectada, cuánto consume y desde cuándo. Todo el camping, de un vistazo.",
      ca: "Saps quina parcel·la està connectada, quant consumix i des de quan. Tot el càmping, d'un colp d'ull.",
      en: "See which pitch is connected, how much it is using and since when. The whole campsite at a glance.",
    },
  },
  {
    code: "TK",
    title: { es: "Tickets de electricidad", ca: "Tiquets d'electricitat", en: "Electricity tickets" },
    body: {
      es: "Emite y controla los tickets de consumo eléctrico. Cada kWh queda registrado y cobrado, sin discusiones a la salida.",
      ca: "Emet i controla els tiquets de consum elèctric. Cada kWh queda registrat i cobrat, sense discussions a l'eixida.",
      en: "Issue and track electricity consumption tickets. Every kWh is recorded and billed, with no arguments at check-out.",
    },
  },
  {
    code: "HR",
    title: { es: "Horarios", ca: "Horaris", en: "Schedules" },
    body: {
      es: "Organiza los horarios del camping y de sus servicios desde el mismo panel en el que gestionas todo lo demás.",
      ca: "Organitza els horaris del càmping i dels seus serveis des del mateix panell en què gestiones tota la resta.",
      en: "Organise campsite and service schedules from the same dashboard you use to manage everything else.",
    },
  },
  {
    code: "GR",
    title: { es: "Gráficos orientativos", ca: "Gràfics orientatius", en: "At-a-glance charts" },
    body: {
      es: "Consumo por parcela, por día o por temporada, en gráficos claros que te ayudan a anticiparte.",
      ca: "Consum per parcel·la, per dia o per temporada, en gràfics clars que t'ajuden a anticipar-te.",
      en: "Consumption by pitch, by day or by season, in clear charts that help you plan ahead.",
    },
  },
  {
    code: "€",
    title: { es: "Informes de caja", ca: "Informes de caixa", en: "Cash reports" },
    body: {
      es: "Estancias y electricidad cuadradas en cada cierre. Informes de caja listos para revisar o pasar a tu asesoría.",
      ca: "Estades i electricitat quadrades en cada tancament. Informes de caixa preparats per a revisar o passar a la teua assessoria.",
      en: "Stays and electricity reconciled at every cash-up. Cash reports ready to review or send to your accountant.",
    },
  },
];

const steps: (Item & { n: string })[] = [
  {
    n: "01",
    title: { es: "Llega el cliente", ca: "Arriba el client", en: "The guest arrives" },
    body: {
      es: "Check-in rápido, con su ficha creada o recuperada de visitas anteriores.",
      ca: "Check-in ràpid, amb la seua fitxa creada o recuperada de visites anteriors.",
      en: "Quick check-in, with their record created or retrieved from previous visits.",
    },
  },
  {
    n: "02",
    title: { es: "Parcela y suministro", ca: "Parcel·la i subministrament", en: "Pitch and supply" },
    body: {
      es: "Asignas la parcela y el suministro eléctrico queda vinculado a su estancia.",
      ca: "Assignes la parcel·la i el subministrament elèctric queda vinculat a la seua estada.",
      en: "You assign the pitch and the electricity supply is linked to their stay.",
    },
  },
  {
    n: "03",
    title: { es: "Consumo bajo control", ca: "Consum sota control", en: "Consumption under control" },
    body: {
      es: "Tickets de electricidad y consumo por parcela, visibles en tiempo real en el panel.",
      ca: "Tiquets d'electricitat i consum per parcel·la, visibles en temps real en el panell.",
      en: "Electricity tickets and consumption per pitch, visible in real time on the dashboard.",
    },
  },
  {
    n: "04",
    title: { es: "Salida y caja", ca: "Eixida i caixa", en: "Check-out and cash-up" },
    body: {
      es: "Cobro sin sorpresas y cierre de caja con estancias y electricidad cuadradas.",
      ca: "Cobrament sense sorpreses i tancament de caixa amb estades i electricitat quadrades.",
      en: "Payment with no surprises and a cash-up with stays and electricity reconciled.",
    },
  },
];

const checks: Item[] = [
  {
    title: { es: "¿Mide la luz o solo la apunta?", ca: "Mesura la llum o només l'apunta?", en: "Does it measure electricity or just note it down?" },
    body: {
      es: "La mide. Lee los vatios, los amperios y los kWh de cada parcela desde medidores Shelly, sin pasar a tomar lecturas.",
      ca: "La mesura. Llig els watts, els ampers i els kWh de cada parcel·la des de mesuradors Shelly, sense passar a prendre lectures.",
      en: "It measures it. It reads watts, amps and kWh for each pitch from Shelly meters, with no manual readings.",
    },
  },
  {
    title: { es: "¿Admite tus tarifas?", ca: "Admet les teues tarifes?", en: "Does it handle your rates?" },
    body: {
      es: "Creas las que necesites: por kWh, con precio inicial y kWh gratuitos, o por día según los amperios. Puedes tener una de temporada y otra de larga estancia.",
      ca: "Crees les que necessites: per kWh, amb preu inicial i kWh gratuïts, o per dia segons els ampers. Pots tindre'n una de temporada i una altra de llarga estada.",
      en: "Create as many as you need: by kWh, with a starting price and free kWh, or per day according to amps. You can have one for the season and another for long stays.",
    },
  },
  {
    title: { es: "¿Encuentras a un cliente rápido?", ca: "Trobes un client de pressa?", en: "Can you find a guest quickly?" },
    body: {
      es: "Buscas por parcela, por cliente o por matrícula, y filtras las parcelas ocupadas y libres.",
      ca: "Busques per parcel·la, per client o per matrícula, i filtres les parcel·les ocupades i lliures.",
      en: "Search by pitch, guest or number plate, and filter occupied and free pitches.",
    },
  },
  {
    title: { es: "¿Puedes llevarte tus datos?", ca: "Pots endur-te les teues dades?", en: "Can you take your data with you?" },
    body: {
      es: "Los informes de reservas y de caja se exportan en CSV y en PDF.",
      ca: "Els informes de reserves i de caixa s'exporten en CSV i en PDF.",
      en: "Booking and cash reports export to CSV and PDF.",
    },
  },
  {
    title: { es: "¿Quién te atiende?", ca: "Qui t'atén?", en: "Who looks after you?" },
    body: {
      es: "El equipo que desarrolla el programa, desde Gata de Gorgos y Valencia, en castellano, valenciano o inglés.",
      ca: "L'equip que desenvolupa el programa, des de Gata de Gorgos i València, en castellà, valencià o anglés.",
      en: "The team that builds the software, from Gata de Gorgos and Valencia, in Spanish, Valencian or English.",
    },
  },
];

const faqs: { q: Localized; a: Localized }[] = [
  {
    q: { es: "¿Qué es un software de gestión de campings?", ca: "Què és un programari de gestió de càmpings?", en: "What is campsite management software?" },
    a: {
      es: "Es el programa con el que la recepción registra entradas y salidas, asigna parcelas, guarda los datos de los clientes y controla los cobros. El nuestro añade la medición de la electricidad de cada parcela.",
      ca: "És el programa amb què la recepció registra entrades i eixides, assigna parcel·les, guarda les dades dels clients i controla els cobraments. El nostre afig el mesurament de l'electricitat de cada parcel·la.",
      en: "It is the program reception uses to record arrivals and departures, assign pitches, store guest details and track payments. Ours also measures the electricity used on each pitch.",
    },
  },
  {
    q: { es: "¿Sirve para un área de autocaravanas?", ca: "Servix per a una àrea d'autocaravanes?", en: "Does it work for a motorhome area?" },
    a: {
      es: "Sí. Cada plaza se gestiona como una parcela, con su matrícula, su hora de entrada y de salida, y su consumo eléctrico.",
      ca: "Sí. Cada plaça es gestiona com una parcel·la, amb la seua matrícula, la seua hora d'entrada i d'eixida, i el seu consum elèctric.",
      en: "Yes. Each space is managed as a pitch, with its number plate, arrival and departure times, and electricity consumption.",
    },
  },
  {
    q: { es: "¿Cuánto cuesta el software para campings?", ca: "Quant costa el programari per a càmpings?", en: "How much does the campsite software cost?" },
    a: {
      es: "Preparamos un presupuesto para cada camping. Para calcularlo necesitamos saber cuántas parcelas tienes y si ya mides la luz de cada una. Lo vemos en la demo.",
      ca: "Preparem un pressupost per a cada càmping. Per a calcular-lo necessitem saber quantes parcel·les tens i si ja mesures la llum de cadascuna. Ho veiem en la demo.",
      en: "We prepare a quote for each campsite. To work it out we need to know how many pitches you have and whether you already meter each one. We go through it in the demo.",
    },
  },
  {
    q: { es: "Ya uso un programa de reservas. ¿Puedo combinarlo?", ca: "Ja use un programa de reserves. Puc combinar-lo?", en: "I already use booking software. Can I combine them?" },
    a: {
      es: "Depende de cuál sea. Dinos qué programa usas y te decimos antes de contratar si se pueden conectar.",
      ca: "Depén de quin siga. Digues-nos quin programa uses i et direm abans de contractar si es poden connectar.",
      en: "It depends which one. Tell us what you use and we'll tell you before you sign up whether they can be connected.",
    },
  },
];

// Icono de cada función (por su código). "clock" se dibuja aquí: no existe en el juego común.
const featureIcons: Record<string, string> = { IN: "pin", CL: "crm", kW: "bolt", TK: "pos", HR: "clock", GR: "chart", "€": "accounting" };

export default async function CampingSoftwarePage() {
  const t = await getT();
  return (
    <>
      <SoftwareSchema
        path="/software/gestion-campings"
        name={t("Software de gestión de campings de EPSIG", "Programari de gestió de càmpings d'EPSIG", "EPSIG campsite management software")}
        description={t(...description)}
        features={features.map((feature) => t(feature.title))}
        screenshots={[
          "/software/app-camping-consumo-electrico-parcela.webp",
          "/software/app-camping-informe-caja.webp",
          "/software/app-camping-tarifas-shelly.webp",
        ]}
        video={{
          name: t("Demo del software de gestión de campings", "Demo del programari de gestió de càmpings", "Campsite management software demo"),
          description: t(
            "Recorrido por la app: parcelas en directo, check-in, consumo eléctrico de una parcela, informes de caja y tarifas.",
            "Recorregut per l'app: parcel·les en directe, check-in, consum elèctric d'una parcel·la, informes de caixa i tarifes.",
            "App tour: live pitches, check-in, a pitch's electricity consumption, cash reports and rates.",
          ),
          file: "/software/camper-shelly-demo-1080p.mp4",
          poster: "/software/camper-shelly-poster-1080p.webp",
          uploadDate: "2026-10-14T08:35:27+02:00",
          duration: "PT26S",
        }}
      />
      <header className="relative overflow-hidden bg-surface-dark pt-20 text-white sm:pt-24">
        <HeroBackdrop />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 pb-20 sm:px-6 sm:pb-28 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div>
            <div className="hero-in" style={{ "--d": "0ms" } as React.CSSProperties}>
              <Breadcrumbs path="/software/gestion-campings" align="left" className="mb-6" />
            </div>
            <div className="hero-in" style={{ "--d": "80ms" } as React.CSSProperties}>
              <div className="eyebrow eyebrow-dark">
                {t("Campings y áreas camper", "Càmpings i àrees càmper", "Campsites and camper areas")}
              </div>
            </div>
            <SplitText
              as="h1"
              trigger="load"
              delay={160}
              text={t<Segment[]>(
                ["Software de gestión de campings,", { text: "luz incluida.", className: "text-shine" }],
                ["Programari de gestió de càmpings,", { text: "llum inclosa.", className: "text-shine" }],
                ["Campsite management software,", { text: "electricity included.", className: "text-shine" }],
              )}
              className="mt-6 mb-6 text-[36px] leading-[1.05] text-white sm:text-[50px] lg:text-[54px]"
            />
            <p
              className="hero-in mb-9 max-w-[48ch] text-[16px] leading-relaxed text-mist-soft sm:text-[17.5px]"
              style={{ "--d": "480ms" } as React.CSSProperties}
            >
              {t(
                "Haz el check-in, asigna la parcela, mide la luz que gasta cada cliente y cierra la caja desde el mismo programa. Sin libretas ni hojas de cálculo.",
                "Fes el check-in, assigna la parcel·la, mesura la llum que gasta cada client i tanca la caixa des del mateix programa. Sense llibretes ni fulls de càlcul.",
                "Check guests in, assign the pitch, measure the electricity each guest uses and cash up, all from the same program. No notebooks, no spreadsheets.",
              )}
            </p>
            <div className="hero-in flex flex-wrap gap-3" style={{ "--d": "600ms" } as React.CSSProperties}>
              <a href={BOOKING_URL} target="_blank" rel="noopener" data-magnetic className="btn btn-primary">
                {t("Solicita una demo", "Sol·licita una demo", "Request a demo")}
              </a>
              <a href="#funciones" data-magnetic className="btn btn-ghost">
                {t("Ver funciones ↓", "Veure funcions ↓", "See features ↓")}
              </a>
            </div>
          </div>

          {/* Vídeo del producto dentro de un marco con halo de luz */}
          <div className="hero-in relative min-w-0" style={{ "--d": "320ms" } as React.CSSProperties}>
            <div
              className="pointer-events-none absolute -inset-6 rounded-[40px] opacity-80 blur-3xl sm:-inset-10"
              style={{ background: "radial-gradient(ellipse at 60% 40%, rgba(61,143,224,.45), rgba(42,107,165,.12) 55%, transparent 75%)" }}
              aria-hidden
            />
            <div className="relative">
              <CampingAppVideo />
            </div>
            <span
              className="glass float pointer-events-none absolute -top-4 right-4 hidden items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-white backdrop-blur-md sm:flex"
              style={{ "--fd": "0.4s" } as React.CSSProperties}
              aria-hidden
            >
              <Icon name="bolt" className="h-3.5 w-3.5 text-[#f5c542]" />
              12,4 kWh
            </span>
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
            eyebrow={t("Funciones", "Funcions", "Features")}
            title={t("Un programa para toda la recepción del camping", "Un programa per a tota la recepció del càmping", "One program for the whole campsite reception")}
            body={t(
              "Un CRM pensado para la recepción de un camping, no un programa genérico adaptado a la fuerza.",
              "Un CRM pensat per a la recepció d'un càmping, no un programa genèric adaptat a la força.",
              "A CRM designed for campsite reception, not generic software forced to fit.",
            )}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {features.map((feature, index) => (
              <Reveal key={feature.code} className="h-full" delay={(index % 4) * 0.08}>
                <TiltCard className="card-light group h-full p-6">
                  <div className="mb-6 flex items-center justify-between">
                    <span className="icon-tile transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" aria-hidden>
                      <FeatureIcon name={featureIcons[feature.code]} />
                    </span>
                    <span className="font-mono text-[12px] text-ink-faint" aria-hidden>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mb-2 text-[17px] text-ink">{t(feature.title)}</h3>
                  <p className="text-[14px] leading-relaxed text-ink-soft">{t(feature.body)}</p>
                </TiltCard>
              </Reveal>
            ))}
            {/* Octava casilla: mapa de parcelas que se encienden (decorativo) */}
            <Reveal className="h-full" delay={0.24} direction="scale">
              <div
                className="relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-brand bg-surface-dark p-6 shadow-[0_30px_60px_-34px_rgba(11,18,32,.6)]"
                aria-hidden
              >
                <div className="stars pointer-events-none absolute inset-0" />
                <div
                  className="pointer-events-none absolute -top-20 -right-16 h-48 w-48 rounded-full"
                  style={{ background: "radial-gradient(circle, rgba(61,143,224,.5), transparent 70%)" }}
                />
                <div className="relative grid grid-cols-5 gap-1.5">
                  {Array.from({ length: 15 }).map((_, i) => (
                    <span
                      key={i}
                      className={`aspect-square rounded-md border ${
                        [0, 2, 3, 6, 8, 11, 12, 14].includes(i)
                          ? "animate-pulse border-accent/50 bg-accent/30 shadow-[0_0_14px_-4px_rgba(90,169,230,.9)]"
                          : i === 9
                            ? "border-[#f5b14c]/50 bg-[#f5b14c]/25"
                            : "border-white/10 bg-white/[0.04]"
                      }`}
                      style={{ animationDelay: `${(i % 5) * 0.35}s`, animationDuration: "2.8s" }}
                    />
                  ))}
                </div>
                <div className="relative mt-5 flex items-end justify-between gap-3">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] text-mist-soft">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent shadow-[0_0_8px_#5aa9e6]" />
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] text-white">
                    <Icon name="bolt" className="h-3.5 w-3.5 text-[#f5c542]" />
                    12,4 kWh
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-night py-28 text-white sm:py-36">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] max-w-[160%] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(ellipse, rgba(42,107,165,.28), transparent 65%)" }}
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
          <SectionHeading
            eyebrow={t("Cómo funciona", "Com funciona", "How it works")}
            title={t("De la llegada al cierre de caja, sin perder un kWh", "De l'arribada al tancament de caixa, sense perdre ni un kWh", "From arrival to cash-up, without losing a single kWh")}
            dark
          />
          <Steps steps={steps.map((step) => ({ n: step.n, title: t(step.title), body: t(step.body) }))} />
        </div>
      </section>

      <section className="section-tint relative overflow-hidden py-28 sm:py-36">
        <div className="mx-auto flex max-w-6xl flex-col gap-20 px-5 sm:gap-28 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <h2 className="text-[30px] leading-[1.1] text-ink sm:text-[38px]">
                {t("La luz de cada parcela, medida y cobrada", "La llum de cada parcel·la, mesurada i cobrada", "Electricity on every pitch, measured and billed")}
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">
                {t(
                  "El programa lee el consumo de cada parcela y lo pasa al ticket con la tarifa que tú elijas: por kWh, con kWh incluidos al día o plana según los amperios.",
                  "El programa llig el consum de cada parcel·la i el passa al tiquet amb la tarifa que tu tries: per kWh, amb kWh inclosos al dia o plana segons els ampers.",
                  "The software reads each pitch's consumption and adds it to the ticket at the rate you choose: by kWh, with free kWh per day, or flat according to amps.",
                )}
              </p>
              <Link href="/software/control-electrico-camping" className="mt-6 inline-block py-2 text-[15px] font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
                {t("Cómo funciona el control eléctrico para campings", "Com funciona el control elèctric per a càmpings", "How campsite electricity control works")}
              </Link>
            </div>
            <LoopVideo
              sources={[{ src: "/software/camper-shelly-demo-1080p.mp4", type: "video/mp4" }]}
              sizes="(min-width: 1024px) 640px, 95vw"
              poster="/software/app-camping-consumo-electrico-parcela.webp"
              from={14.8}
              to={20.3}
              ratio="16 / 9"
              label={t(
                "Ficha de una parcela en el software de camping: datos del cliente, vatios, amperios, kWh, ticket de consumo y gráfico",
                "Fitxa d'una parcel·la en el programari de càmping: dades del client, watts, ampers, kWh, tiquet de consum i gràfic",
                "Pitch record in the campsite software: guest details, watts, amps, kWh, consumption ticket and chart",
              )}
            />
          </div>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
            <div className="lg:order-2">
              <h2 className="text-[30px] leading-[1.1] text-ink sm:text-[38px]">
                {t("La caja del camping, separada por efectivo y tarjeta", "La caixa del càmping, separada per efectiu i targeta", "The campsite till, split by cash and card")}
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">
                {t(
                  "Consulta las reservas activas y cerradas, lo que queda pendiente de cobro y el resumen de caja entre dos fechas. Cada informe se descarga en CSV o PDF para revisarlo o enviarlo a tu asesoría.",
                  "Consulta les reserves actives i tancades, el que queda pendent de cobrament i el resum de caixa entre dos dates. Cada informe es descarrega en CSV o PDF per a revisar-lo o enviar-lo a la teua assessoria.",
                  "See active and closed bookings, outstanding payments and the cash summary between two dates. Every report downloads as CSV or PDF, to review or send to your accountant.",
                )}
              </p>
            </div>
            <LoopVideo
              sources={[{ src: "/software/camper-shelly-demo-1080p.mp4", type: "video/mp4" }]}
              sizes="(min-width: 1024px) 640px, 95vw"
              poster="/software/app-camping-informe-caja.webp"
              from={20.7}
              to={23.2}
              ratio="16 / 9"
              label={t(
                "Resumen de caja del software de camping con el total cobrado, efectivo, tarjeta y exportación a CSV y PDF",
                "Resum de caixa del programari de càmping amb el total cobrat, efectiu, targeta i exportació a CSV i PDF",
                "Cash summary in the campsite software with total collected, cash, card and CSV and PDF export",
              )}
            />
          </div>
        </div>
      </section>

      <section className="bg-surface py-28 sm:py-36">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <SectionHeading
            eyebrow={t("Antes de comprar", "Abans de comprar", "Before you buy")}
            title={t("Qué comprobar al elegir un programa para tu camping", "Què comprovar en triar un programa per al teu càmping", "What to check when choosing campsite software")}
            body={t(
              "Hazle estas preguntas a cualquier proveedor. Estas son nuestras respuestas.",
              "Fes estes preguntes a qualsevol proveïdor. Estes són les nostres respostes.",
              "Ask any supplier these questions. Here are our answers.",
            )}
          />
          <dl className="mx-auto max-w-4xl divide-y divide-line border-y border-line">
            {checks.map((check) => (
              <div key={check.title.es} className="grid gap-2 py-6 sm:grid-cols-[0.8fr_1.2fr] sm:gap-10">
                <dt className="text-[17px] font-semibold text-ink">{t(check.title)}</dt>
                <dd className="text-[15px] leading-relaxed text-ink-soft">{t(check.body)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Faq title={t("Dudas sobre el software para campings", "Dubtes sobre el programari per a càmpings", "Questions about the campsite software")} items={faqs} />

      <CtaBand
        title={t("¿Lo vemos funcionando en tu camping?", "El veiem funcionant en el teu càmping?", "Shall we see it working at your campsite?")}
        body={t(
          "Te enseñamos el software con una demo adaptada a tus parcelas y a tu forma de trabajar.",
          "T'ensenyem el programari amb una demo adaptada a les teues parcel·les i a la teua manera de treballar.",
          "We'll show you the software with a demo tailored to your pitches and the way you work.",
        )}
        ctaLabel={t("Solicitar una demo", "Sol·licitar una demo", "Request a demo")}
      />
    </>
  );
}

function FeatureIcon({ name }: { name: string }) {
  if (name === "clock") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    );
  }
  return <Icon name={name} className="h-5 w-5" />;
}

// Pasos en línea de tiempo: la línea se dibuja al entrar y un pulso de luz la recorre.
function Steps({ steps }: { steps: { n: string; title: string; body: string }[] }) {
  return (
    <div data-observe className="relative">
      <div className="pointer-events-none absolute top-[22px] right-[12.5%] left-[12.5%] hidden h-px lg:block" aria-hidden>
        <span className="draw-line absolute inset-0 bg-gradient-to-r from-accent/10 via-accent/60 to-accent/10" />
        <svg className="absolute inset-x-0 -top-1 h-2 w-full overflow-visible" viewBox="0 0 100 2" preserveAspectRatio="none" fill="none">
          <path
            d="M0,1 L100,1"
            pathLength={100}
            stroke="#b5dcfb"
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="trace-pulse"
            style={{ strokeDasharray: "14 86", animationDuration: "4.5s", filter: "drop-shadow(0 0 5px #5aa9e6)" } as React.CSSProperties}
          />
        </svg>
      </div>
      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {steps.map((step, index) => (
          <li key={step.n} className="h-full">
            <Reveal className="flex h-full flex-col" delay={0.15 + index * 0.12}>
              <span
                className="relative z-10 mb-5 grid h-11 w-11 place-items-center rounded-full border border-accent/50 bg-surface-dark font-mono text-[13px] font-medium text-ice shadow-[0_0_30px_-4px_rgba(61,143,224,.8)] lg:mx-auto"
              >
                {step.n}
              </span>
              <div className="glass card-spotlight flex-1 rounded-panel p-6">
                <h3 className="mb-2 text-[17px] text-white">{step.title}</h3>
                <p className="text-[14px] leading-relaxed text-mist-soft">{step.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}
