import type { Metadata } from "next";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/reveal";
import IndexMark from "@/components/index-mark";
import Faq from "@/components/faq";
import SectionHeading from "@/components/section-heading";
import TiltCard from "@/components/tilt-card";
import Icon, { moduleIcons } from "@/components/icons";
import CtaBand from "@/components/sections/cta-band";
import { LinkRows } from "@/components/detail-sections";
import { odooZones } from "@/lib/odoo-zones";
import { odooModules } from "@/lib/site";
import type { Localized } from "@/lib/i18n";
import { getT, pageMetadata } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata("/servicios/odoo", {
    title: t("Implantación de Odoo ERP para pymes: partner oficial", "Implantació d'Odoo ERP per a pimes: partner oficial", "Odoo ERP Implementation for SMEs in Spain"),
    description: t(
      "Centraliza ventas, compras, stock y contabilidad en Odoo. Diagnóstico gratuito, migración, formación y soporte para pymes en Valencia y la Marina Alta.",
      "Centralitza vendes, compres, estoc i comptabilitat en Odoo. Diagnòstic gratuït, migració, formació i suport per a pimes a València i la Marina Alta.",
      "Run sales, purchasing, stock and accounting in one place with Odoo. Free assessment, data migration, training and support for SMEs in Valencia and Alicante.",
    ),
  });
}

const steps: { n: string; title: Localized; body: Localized }[] = [
  {
    n: "01",
    title: { es: "Diagnóstico", ca: "Diagnòstic", en: "Assessment" },
    body: {
      es: "Analizamos cómo gestiona tu empresa hoy — hojas de cálculo, papel, otros programas — y qué módulos de Odoo lo resuelven.",
      ca: "Analitzem com gestiona hui la teua empresa — fulls de càlcul, paper, altres programes — i quins mòduls d'Odoo ho resolen.",
      en: "We analyse how your business is run today — spreadsheets, paper, other software — and which Odoo modules can solve it.",
    },
  },
  {
    n: "02",
    title: { es: "Configuración", ca: "Configuració", en: "Configuration" },
    body: {
      es: "Adaptamos Odoo a tu forma de trabajar: CRM, ventas, compras, inventario y contabilidad conectados entre sí.",
      ca: "Adaptem Odoo a la teua manera de treballar: CRM, vendes, compres, inventari i comptabilitat connectats entre si.",
      en: "We tailor Odoo to the way you work: CRM, sales, purchasing, inventory and accounting, all connected.",
    },
  },
  {
    n: "03",
    title: { es: "Migración de datos", ca: "Migració de dades", en: "Data migration" },
    body: {
      es: "Traspasamos clientes, productos, histórico de ventas y contabilidad sin que tu día a día se detenga.",
      ca: "Traspassem clients, productes, històric de vendes i comptabilitat sense que el teu dia a dia s'ature.",
      en: "We transfer customers, products, sales history and accounts without bringing your day-to-day to a halt.",
    },
  },
  {
    n: "04",
    title: { es: "Formación", ca: "Formació", en: "Training" },
    body: {
      es: "Tu equipo aprende a usar el sistema con casos reales de tu negocio, no con manuales genéricos.",
      ca: "El teu equip aprén a utilitzar el sistema amb casos reals del teu negoci, no amb manuals genèrics.",
      en: "Your team learns the system using real cases from your business, not generic manuals.",
    },
  },
  {
    n: "05",
    title: { es: "Soporte continuo", ca: "Suport continu", en: "Ongoing support" },
    body: {
      es: "Acompañamos la implantación después del arranque: ajustes, dudas y nuevos módulos según creces.",
      ca: "Acompanyem la implantació després de l'arrancada: ajustos, dubtes i nous mòduls a mesura que creixes.",
      en: "We stay by your side after go-live: adjustments, questions and new modules as you grow.",
    },
  },
];

// Situaciones habituales en una empresa con los datos repartidos y cómo se trabaja con Odoo.
const problems: { now: Localized; odoo: Localized }[] = [
  {
    now: { es: "El stock se lleva en un Excel que solo entiende una persona.", ca: "L'estoc es porta en un Excel que només entén una persona.", en: "Stock lives in a spreadsheet only one person understands." },
    odoo: { es: "Cada venta y cada compra actualizan el inventario, y todo el equipo ve las mismas existencias.", ca: "Cada venda i cada compra actualitzen l'inventari, i tot l'equip veu les mateixes existències.", en: "Every sale and purchase updates the inventory, and the whole team sees the same stock." },
  },
  {
    now: { es: "El mismo dato se teclea en el presupuesto, en el albarán y en la factura.", ca: "La mateixa dada es tecleja en el pressupost, en l'albarà i en la factura.", en: "The same details are typed into the quote, the delivery note and the invoice." },
    odoo: { es: "El presupuesto aceptado se convierte en pedido, entrega y factura sin volver a escribirlo.", ca: "El pressupost acceptat es convertix en comanda, entrega i factura sense tornar a escriure'l.", en: "An accepted quote becomes an order, a delivery and an invoice without retyping it." },
  },
  {
    now: { es: "Los clientes están repartidos entre correos, agendas y el móvil de cada comercial.", ca: "Els clients estan repartits entre correus, agendes i el mòbil de cada comercial.", en: "Customer details are scattered across inboxes, diaries and each salesperson's phone." },
    odoo: { es: "Una ficha por cliente con sus conversaciones, presupuestos, pedidos y facturas.", ca: "Una fitxa per client amb les seues converses, pressupostos, comandes i factures.", en: "One record per customer, with their conversations, quotes, orders and invoices." },
  },
  {
    now: { es: "Para saber cómo va el mes hay que esperar a que alguien junte los números.", ca: "Per a saber com va el mes cal esperar que algú ajunte els números.", en: "To know how the month is going, you wait for someone to pull the figures together." },
    odoo: { es: "Ventas, cobros pendientes y gastos se consultan en el momento, con los datos del día.", ca: "Vendes, cobraments pendents i despeses es consulten al moment, amb les dades del dia.", en: "Sales, outstanding payments and expenses are there to check at any time, with today's data." },
  },
];

// Otros servicios de EPSIG que se cruzan con una implantación de Odoo.
const related: { href: string; label: Localized; body: Localized }[] = [
  {
    href: "/fiscal-contable",
    label: { es: "Asesoría fiscal y contable", ca: "Assessoria fiscal i comptable", en: "Tax and accounting advisory" },
    body: { es: "Para que la contabilidad de Odoo quede bien planteada desde el primer asiento.", ca: "Perquè la comptabilitat d'Odoo quede ben plantejada des del primer assentament.", en: "So your accounts in Odoo are set up properly from the first entry." },
  },
  {
    href: "/software/conectores",
    label: { es: "Conectores a medida", ca: "Connectors a mida", en: "Custom connectors" },
    body: { es: "Si hay un programa que no quieres dejar, estudiamos cómo enlazarlo.", ca: "Si hi ha un programa que no vols deixar, estudiem com enllaçar-lo.", en: "If there's a program you don't want to give up, we look at how to link it." },
  },
  {
    href: "/software/control-de-fichajes",
    label: { es: "Control de fichajes con EpTime", ca: "Control de fitxatges amb EpTime", en: "Time tracking with EpTime" },
    body: { es: "Tu equipo ficha desde el móvil o el ordenador y las horas se exportan a Odoo.", ca: "El teu equip fitxa des del mòbil o l'ordinador i les hores s'exporten a Odoo.", en: "Your team clocks in from a phone or computer and the hours are exported to Odoo." },
  },
  {
    href: "/servicios/proteccion-del-negocio",
    label: { es: "Ciberseguridad", ca: "Ciberseguretat", en: "Cybersecurity" },
    body: { es: "Con toda la empresa en un sistema, proteger equipos y accesos importa más.", ca: "Amb tota l'empresa en un sistema, protegir equips i accessos importa més.", en: "With the whole business in one system, protecting devices and access matters more." },
  },
];

const faqs: { q: Localized; a: Localized }[] = [
  {
    q: { es: "¿Mi empresa es demasiado pequeña para Odoo?", ca: "La meua empresa és massa menuda per a Odoo?", en: "Is my business too small for Odoo?" },
    a: {
      es: "Importa más cómo trabajas que cuántos sois. Si usas varios programas u hojas de cálculo que no se hablan entre sí, centralizar suele tener sentido. Si con lo que tienes te basta, en el diagnóstico te lo diremos.",
      ca: "Importa més com treballes que quants sou. Si uses diversos programes o fulls de càlcul que no es parlen entre si, centralitzar sol tindre sentit. Si amb el que tens en tens prou, en el diagnòstic t'ho direm.",
      en: "How you work matters more than how many of you there are. If you use several programs or spreadsheets that don't talk to each other, centralising usually makes sense. If what you have is enough, we'll tell you so in the assessment.",
    },
  },
  {
    q: { es: "¿Cuánto cuesta implantar Odoo?", ca: "Quant costa implantar Odoo?", en: "How much does it cost to implement Odoo?" },
    a: {
      es: "Depende de los usuarios, los módulos, los datos que haya que traspasar y si necesitas algo a medida. Son dos partes: la licencia de Odoo, si eliges una edición de pago, y el trabajo de implantación. Tras el diagnóstico gratuito te damos un presupuesto ajustado a lo que necesitas.",
      ca: "Depén dels usuaris, els mòduls, les dades que calga traspassar i si necessites alguna cosa a mida. Són dos parts: la llicència d'Odoo, si tries una edició de pagament, i el treball d'implantació. Després del diagnòstic gratuït et donem un pressupost ajustat al que necessites.",
      en: "It depends on the number of users, the modules, the data to be transferred and whether you need anything custom. There are two parts: the Odoo licence, if you choose a paid edition, and the implementation work. After the free assessment we give you a quote based on what you need.",
    },
  },
  {
    q: { es: "¿Cuánto se tarda en implantarlo?", ca: "Quant es tarda a implantar-lo?", en: "How long does it take?" },
    a: {
      es: "Depende de los módulos y del estado de tus datos. Por eso recomendamos empezar por lo esencial, por ejemplo ventas y facturación, y añadir el resto por fases cuando el equipo ya se maneja. Antes de empezar te damos un calendario.",
      ca: "Depén dels mòduls i de l'estat de les teues dades. Per això recomanem començar per l'essencial, per exemple vendes i facturació, i afegir la resta per fases quan l'equip ja s'hi maneja. Abans de començar et donem un calendari.",
      en: "It depends on the modules and the state of your data. That's why we recommend starting with the essentials, such as sales and invoicing, and adding the rest in phases once the team is comfortable. We give you a schedule before we start.",
    },
  },
  {
    q: { es: "¿Puedo pasar los datos de mi programa actual?", ca: "Puc passar les dades del meu programa actual?", en: "Can I bring over the data from my current software?" },
    a: {
      es: "En general sí, siempre que el programa permita exportarlos, por ejemplo a Excel o CSV. Clientes, proveedores y productos suelen ser lo más sencillo. Con el histórico y la contabilidad revisamos contigo qué merece la pena traer.",
      ca: "En general sí, sempre que el programa permeta exportar-les, per exemple a Excel o CSV. Clients, proveïdors i productes solen ser el més senzill. Amb l'històric i la comptabilitat revisem amb tu què val la pena portar.",
      en: "Generally yes, as long as the software can export it, for instance to Excel or CSV. Customers, suppliers and products are usually the easiest part. For past records and accounts, we go through what is worth bringing across with you.",
    },
  },
  {
    q: { es: "¿Qué diferencia hay entre Odoo Community y Enterprise?", ca: "Quina diferència hi ha entre Odoo Community i Enterprise?", en: "What's the difference between Odoo Community and Enterprise?" },
    a: {
      es: "Community es el núcleo de código abierto, sin coste de licencia. Enterprise es la edición de pago, construida sobre ese núcleo, con más funciones, como la contabilidad completa. Te ayudamos a ver cuál encaja contigo antes de contratar nada.",
      ca: "Community és el nucli de codi obert, sense cost de llicència. Enterprise és l'edició de pagament, construïda sobre eixe nucli, amb més funcions, com la comptabilitat completa. T'ajudem a veure quina t'encaixa abans de contractar res.",
      en: "Community is the open-source core, with no licence fee. Enterprise is the paid edition built on top of it, with more features, such as full accounting. We help you see which one suits you before you sign up to anything.",
    },
  },
  {
    q: { es: "¿Odoo sirve para VERI*FACTU y la factura electrónica?", ca: "Odoo servix per a VERI*FACTU i la factura electrònica?", en: "Does Odoo support VERI*FACTU and e-invoicing in Spain?" },
    a: {
      es: "Odoo incluye funciones para VERI*FACTU y para las facturas a la Administración por FACe, que hay que activar y configurar. Los plazos legales han cambiado varias veces: en el diagnóstico vemos cuál te afecta y qué debes tener preparado.",
      ca: "Odoo inclou funcions per a VERI*FACTU i per a les factures a l'Administració per FACe, que cal activar i configurar. Els terminis legals han canviat diverses vegades: en el diagnòstic veiem quin t'afecta i què has de tindre preparat.",
      en: "Odoo includes features for VERI*FACTU and for invoicing Spanish public bodies through FACe, which need to be enabled and configured. The legal deadlines have changed several times: in the assessment we check which one applies to you and what you need to have ready.",
    },
  },
  {
    q: { es: "¿En qué zonas trabajáis?", ca: "En quines zones treballeu?", en: "Which areas do you cover?" },
    a: {
      es: "Tenemos oficinas en Gata de Gorgos y en Valencia, y trabajamos con empresas de la Marina Alta (Dénia, Xàbia, Calp, Pego…), la Safor (Gandia, Oliva…) y Valencia. Muchas tareas se hacen en remoto y nos desplazamos cuando hace falta.",
      ca: "Tenim oficines a Gata de Gorgos i a València, i treballem amb empreses de la Marina Alta (Dénia, Xàbia, Calp, Pego…), la Safor (Gandia, Oliva…) i València. Moltes tasques es fan en remot i ens desplacem quan cal.",
      en: "We have offices in Gata de Gorgos and Valencia, and we work with businesses in the Marina Alta (Dénia, Xàbia/Jávea, Calp, Pego…), La Safor (Gandia, Oliva…) and Valencia. Much of the work is done remotely, and we come to you when needed.",
    },
  },
];

// Icono de cada paso del proceso, en el mismo orden que `steps`.
const stepIcons = ["chart", "link", "purchase", "crm", "shield"] as const;

export default async function OdooPage() {
  const t = await getT();
  return (
    <>
      <PageHero
        path="/servicios/odoo"
        service={t("Implantación de Odoo ERP", "Implantació d'Odoo ERP", "Odoo ERP implementation")}
        eyebrow="Odoo ERP"
        title={t(
          "Odoo ERP, implantado por quien entiende de empresa",
          "Odoo ERP, implantat per qui entén d'empresa",
          "Odoo ERP, implemented by people who understand business",
        )}
        lead={t(
          "No nos limitamos a venderte licencias: acompañamos la implantación de principio a fin, desde el diagnóstico hasta el soporte del día a día.",
          "No ens limitem a vendre't llicències: acompanyem la implantació de principi a fi, des del diagnòstic fins al suport del dia a dia.",
          "We don't just sell you licences: we guide the implementation from start to finish, from the initial assessment to day-to-day support.",
        )}
      />

      <section className="bg-surface py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading
            eyebrow={t("Por qué centralizar", "Per què centralitzar", "Why centralise")}
            title={t("Cuando cada cosa está en un sitio distinto", "Quan cada cosa està en un lloc diferent", "When everything lives somewhere different")}
            body={t(
              "Un ERP reúne en un solo sistema lo que hoy está en hojas de cálculo, papeles y programas sueltos. Odoo lo hace por módulos, así que solo usas los que necesitas.",
              "Un ERP reunix en un sol sistema el que hui està en fulls de càlcul, papers i programes solts. Odoo ho fa per mòduls, així que només uses els que necessites.",
              "An ERP brings together in one system what is now spread across spreadsheets, paper and separate programs. Odoo does it in modules, so you only use the ones you need.",
            )}
            align="left"
          />
          <ul className="border-t border-line">
            {problems.map((row) => (
              <li key={row.now.es} className="grid grid-cols-1 gap-x-12 gap-y-4 border-b border-line py-7 md:grid-cols-2">
                <div>
                  <h3 className="text-[13px] font-semibold text-ink-soft">{t("Ahora", "Ara", "Today")}</h3>
                  <p className="mt-1.5 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft">{t(row.now)}</p>
                </div>
                <div>
                  <h3 className="text-[13px] font-semibold text-primary">{t("Con Odoo", "Amb Odoo", "With Odoo")}</h3>
                  <p className="mt-1.5 max-w-[46ch] text-[16px] leading-relaxed font-medium text-ink">{t(row.odoo)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-tint relative overflow-hidden py-28 sm:py-36">
        <div
          className="pointer-events-none absolute top-0 -right-40 h-[480px] w-[480px] rounded-full blob-drift-slow"
          style={{ background: "radial-gradient(circle, rgba(90,169,230,.18), transparent 65%)" }}
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-6">
          <SectionHeading
            eyebrow={t("Cómo lo hacemos", "Com ho fem", "How we do it")}
            title={t("Un proceso pensado para pymes", "Un procés pensat per a pimes", "A process designed for SMEs")}
            body=""
            align="left"
          />

          {/* Línea de tiempo: la traza se dibuja al entrar en pantalla y une los cinco pasos */}
          <div data-observe className="relative">
            <div className="absolute top-7 right-[10%] left-[10%] hidden h-px bg-line lg:block" aria-hidden>
              <div className="draw-line h-full w-full bg-gradient-to-r from-primary via-accent to-ice shadow-[0_0_12px_#5aa9e6]" />
            </div>
            <div
              className="absolute top-7 bottom-7 left-7 w-px bg-gradient-to-b from-primary via-accent to-ice/40 sm:hidden"
              aria-hidden
            />
            <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
              {steps.map((step, index) => (
                <li key={step.n} className={index === 4 ? "sm:col-span-2 lg:col-span-1" : undefined}>
                  <Reveal delay={index * 0.1} className="flex h-full gap-4 sm:flex-col lg:items-center">
                    <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-primary/20 bg-white font-mono text-[14px] font-semibold text-primary shadow-[0_14px_30px_-16px_rgba(42,107,165,.7)]">
                      <span
                        className="absolute inset-0 rounded-2xl border border-accent/50 animate-ping [animation-duration:2.6s]"
                        style={{ animationDelay: `${index * 0.5}s` }}
                        aria-hidden
                      />
                      {step.n}
                    </span>
                    <TiltCard className="card-light flex-1 p-6 lg:w-full">
                      <span className="icon-tile mb-5 h-10 w-10 rounded-xl" aria-hidden>
                        <Icon name={stepIcons[index]} className="h-[18px] w-[18px]" />
                      </span>
                      <h3 className="mb-2 text-[18px] text-ink">{t(step.title)}</h3>
                      <p className="text-[13.5px] leading-relaxed text-ink-soft">{t(step.body)}</p>
                    </TiltCard>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-surface-dark py-28 text-white sm:py-36">
        <div className="stars pointer-events-none absolute inset-0" aria-hidden />
        <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden />
        <div
          className="pointer-events-none absolute top-0 left-1/2 h-[520px] w-[900px] max-w-[160%] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(ellipse, rgba(42,107,165,.3), transparent 65%)" }}
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-6">
          <SectionHeading
            eyebrow={t("Módulos", "Mòduls", "Modules")}
            title={t("Un núcleo, todos tus procesos conectados", "Un nucli, tots els teus processos connectats", "One core, all your processes connected")}
            body={t(
              "Empezamos por lo esencial y añadimos módulos a medida que tu empresa lo necesita.",
              "Comencem per l'essencial i afegim mòduls a mesura que la teua empresa ho necessita.",
              "We start with the essentials and add modules as your business needs them.",
            )}
            dark
            className="mb-10 lg:mb-4"
          />

          {/* Núcleo: una traza por columna lleva los datos del núcleo a cada módulo */}
          <div className="relative hidden h-36 lg:block" aria-hidden>
            <svg viewBox="0 0 1000 144" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none">
              {["M500 40 V80 H125 V144", "M500 40 V80 H375 V144", "M500 40 V80 H625 V144", "M500 40 V80 H875 V144"].map((d, i) => (
                <g key={d}>
                  <path d={d} stroke="rgba(140,195,239,.18)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                  <path
                    d={d}
                    pathLength={100}
                    stroke="#8cc3ef"
                    strokeWidth="2"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="trace-pulse"
                    style={{ "--td": `${i * 0.5}s`, filter: "drop-shadow(0 0 4px #5aa9e6)" } as React.CSSProperties}
                  />
                </g>
              ))}
            </svg>
            <span className="absolute top-0 left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-2xl border border-accent/40 bg-gradient-to-b from-[#123058] to-[#0a1830] text-ice shadow-[0_0_40px_-4px_rgba(61,143,224,.7)]">
              <Icon name="spark" className="h-6 w-6 animate-[spin_12s_linear_infinite]" />
            </span>
          </div>

          <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {odooModules.map((mod, index) => (
              <li key={mod.label.es}>
                <Reveal delay={(index % 4) * 0.07 + Math.floor(index / 4) * 0.12} className="h-full">
                  <div className="glass card-spotlight group flex h-full items-center gap-4 rounded-panel p-5 sm:flex-col sm:items-stretch sm:p-6">
                    <div className="flex shrink-0 items-center gap-4 sm:w-full">
                      <span className="icon-tile-dark transition-colors duration-300 group-hover:border-accent/60 group-hover:text-white" aria-hidden>
                        <Icon name={moduleIcons[index]} className="h-5 w-5" />
                      </span>
                      <IndexMark n={index + 1} dark className="hidden flex-1 sm:flex" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[16px] font-semibold text-white">{t(mod.label)}</span>
                      <span className="mt-1 block text-[13px] text-mist-soft">{t(mod.body)}</span>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surface py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-16 px-6 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeading
            eyebrow={t("Más que software", "Més que programari", "More than software")}
            title={t("El programa y las cuentas, con el mismo equipo", "El programa i els comptes, amb el mateix equip", "Your software and your accounts, one team")}
            body={t(
              "Además de partner de Odoo somos asesoría. Entendemos lo que hay detrás de una factura, una nómina o un cierre, y eso se nota al configurar el sistema.",
              "A més de partner d'Odoo som assessoria. Entenem el que hi ha darrere d'una factura, una nòmina o un tancament, i això es nota en configurar el sistema.",
              "As well as an Odoo partner, we are an advisory firm. We understand what lies behind an invoice, a payslip or a year-end close, and that shows when we set up the system.",
            )}
            align="left"
          />
          <LinkRows items={related} />
        </div>
      </section>

      <section className="section-tint py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-16 px-6 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeading
            eyebrow={t("Dónde trabajamos", "On treballem", "Where we work")}
            title={t("Odoo cerca de tu empresa", "Odoo prop de la teua empresa", "Odoo support near your business")}
            body={t(
              "Hacemos muchas tareas en remoto, pero una implantación empieza mejor sentados en la misma mesa.",
              "Fem moltes tasques en remot, però una implantació comença millor asseguts a la mateixa taula.",
              "Much of the work is done remotely, but an implementation starts better around the same table.",
            )}
            align="left"
          />
          <LinkRows items={odooZones.map((zone) => ({ href: `/servicios/odoo/${zone.slug}`, label: zone.linkLabel, body: zone.linkBody }))} />
        </div>
      </section>

      <Faq title={t("Preguntas antes de empezar con Odoo", "Preguntes abans de començar amb Odoo", "Questions before starting with Odoo")} items={faqs} />

      <CtaBand
        title={t(
          "¿Empezamos con un diagnóstico gratuito de tu empresa?",
          "Comencem amb un diagnòstic gratuït de la teua empresa?",
          "Shall we start with a free assessment of your business?",
        )}
        body={t(
          "En 30 minutos vemos qué módulos de Odoo necesitas y cómo implantarlos en tu empresa.",
          "En 30 minuts veiem quins mòduls d'Odoo necessites i com implantar-los en la teua empresa.",
          "In 30 minutes we'll work out which Odoo modules you need and how to implement them in your business.",
        )}
        ctaLabel={t("Habla con un consultor Odoo", "Parla amb un consultor d'Odoo", "Talk to an Odoo consultant")}
        spaced
      />
    </>
  );
}
