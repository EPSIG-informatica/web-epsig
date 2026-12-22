import type { Metadata } from "next";
import { BOOKING_URL } from "@/lib/booking";
import Breadcrumbs from "@/components/breadcrumbs";
import Faq from "@/components/faq";
import HeroBackdrop from "@/components/hero-backdrop";
import Link from "@/components/link";
import SectionHeading from "@/components/section-heading";
import CtaBand from "@/components/sections/cta-band";
import AppScreen from "@/components/software/app-screen";
import SplitText, { type Segment } from "@/components/split-text";
import { getT, pageMetadata } from "@/lib/i18n-server";
import type { Localized } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata("/software/control-electrico-camping", {
    title: t("Control eléctrico para campings por parcela", "Control elèctric per a càmpings per parcel·la", "Campsite Electricity Metering per Pitch"),
    description: t(
      "Mide y cobra la luz de cada parcela de tu camping: contador Shelly, tarifas por kWh o por amperios, ticket de consumo y encendido desde recepción.",
      "Mesura i cobra la llum de cada parcel·la del teu càmping: comptador Shelly, tarifes per kWh o per ampers, tiquet de consum i encesa des de recepció.",
      "Meter and bill electricity on every campsite pitch: Shelly meters, rates by kWh or by amp, consumption tickets and on/off switching from reception.",
    ),
    image: {
      url: "/compartir/control-electrico-campings.jpg",
      alt: t("Consumo eléctrico de una parcela de camping", "Consum elèctric d'una parcel·la de càmping", "Electricity consumption of a campsite pitch"),
    },
  });
}

const controls: { title: Localized; body: Localized }[] = [
  {
    title: { es: "Consumo en directo", ca: "Consum en directe", en: "Live consumption" },
    body: {
      es: "Vatios, amperios y kWh de cada parcela, con su gráfico desde el día de entrada.",
      ca: "Watts, ampers i kWh de cada parcel·la, amb el seu gràfic des del dia d'entrada.",
      en: "Watts, amps and kWh for each pitch, charted from the day of arrival.",
    },
  },
  {
    title: { es: "Encendido desde recepción", ca: "Encesa des de recepció", en: "Switching from reception" },
    body: {
      es: "Cada parcela tiene su botón para dar o cortar la luz sin salir al cuadro.",
      ca: "Cada parcel·la té el seu botó per a donar o tallar la llum sense eixir al quadre.",
      en: "Each pitch has a button to turn power on or off without walking to the panel.",
    },
  },
  {
    title: { es: "Límite de potencia por tarifa", ca: "Límit de potència per tarifa", en: "Power limit per rate" },
    body: {
      es: "Cada tarifa lleva su límite en vatios y amperios: 6 A, 10 A, 16 A o el que contrate el cliente.",
      ca: "Cada tarifa porta el seu límit en watts i ampers: 6 A, 10 A, 16 A o el que contracte el client.",
      en: "Each rate has its own limit in watts and amps: 6 A, 10 A, 16 A or whatever the guest books.",
    },
  },
  {
    title: { es: "Ticket con el detalle diario", ca: "Tiquet amb el detall diari", en: "Ticket with daily detail" },
    body: {
      es: "El cliente ve lo que ha gastado cada día, el precio del kWh y el total.",
      ca: "El client veu el que ha gastat cada dia, el preu del kWh i el total.",
      en: "Guests see what they used each day, the price per kWh and the total.",
    },
  },
];

const rates: { label: Localized; kwh: Localized; amps: Localized }[] = [
  {
    label: { es: "Qué paga el cliente", ca: "Què paga el client", en: "What the guest pays" },
    kwh: { es: "Lo que consume", ca: "El que consumix", en: "What they use" },
    amps: { es: "Un precio fijo al día", ca: "Un preu fix al dia", en: "A fixed price per day" },
  },
  {
    label: { es: "Qué configuras", ca: "Què configures", en: "What you set" },
    kwh: { es: "Precio del kWh, precio inicial y kWh gratuitos al día", ca: "Preu del kWh, preu inicial i kWh gratuïts al dia", en: "Price per kWh, starting price and free kWh per day" },
    amps: { es: "Precio por día según los amperios", ca: "Preu per dia segons els ampers", en: "Daily price according to amps" },
  },
  {
    label: { es: "Cuándo encaja", ca: "Quan encaixa", en: "When it fits" },
    kwh: { es: "Estancias largas y consumos muy distintos entre parcelas", ca: "Estades llargues i consums molt diferents entre parcel·les", en: "Long stays and very uneven use between pitches" },
    amps: { es: "Estancias cortas y cobro por adelantado", ca: "Estades curtes i cobrament per avançat", en: "Short stays and payment in advance" },
  },
];

// Ticket de la demostración (el mismo que se ve en la captura de la cabecera).
const ticket = [
  { used: 2.66, billed: 0.66 },
  { used: 7.02, billed: 5.02 },
  { used: 7.5, billed: 5.5 },
  { used: 1.57, billed: 0 },
];

const faqs: { q: Localized; a: Localized }[] = [
  {
    q: { es: "¿Cómo se cobra la luz en un camping?", ca: "Com es cobra la llum en un càmping?", en: "How do campsites charge for electricity?" },
    a: {
      es: "Hay dos formas habituales: un precio fijo por día según los amperios de la toma, o un precio por kWh consumido. La segunda necesita un medidor en cada parcela. El programa admite las dos y puedes usar una u otra según el cliente.",
      ca: "Hi ha dos formes habituals: un preu fix per dia segons els ampers de la presa, o un preu per kWh consumit. La segona necessita un mesurador en cada parcel·la. El programa admet les dos i pots usar l'una o l'altra segons el client.",
      en: "There are two common ways: a fixed daily price according to the amps of the hook-up, or a price per kWh used. The second needs a meter on each pitch. The software supports both and you can choose per guest.",
    },
  },
  {
    q: { es: "¿Qué contadores hacen falta?", ca: "Quins comptadors fan falta?", en: "What meters do I need?" },
    a: {
      es: "El programa trabaja con dispositivos Shelly. Cada parcela se asocia a un dispositivo y a uno de sus canales, así que un equipo de cuatro canales cubre cuatro parcelas. Los debe instalar un electricista en el cuadro.",
      ca: "El programa treballa amb dispositius Shelly. Cada parcel·la s'associa a un dispositiu i a un dels seus canals, així que un equip de quatre canals cobrix quatre parcel·les. Els ha d'instal·lar un electricista en el quadre.",
      en: "The software works with Shelly devices. Each pitch is linked to a device and one of its channels, so a four-channel unit covers four pitches. An electrician must install them in the panel.",
    },
  },
  {
    q: { es: "¿Puedo incluir unos kWh gratis al día?", ca: "Puc incloure uns kWh gratis al dia?", en: "Can I include some free kWh per day?" },
    a: {
      es: "Sí. Indicas los kWh gratuitos en la tarifa y el ticket los descuenta día a día. Solo se cobra lo que pasa de esa cantidad.",
      ca: "Sí. Indiques els kWh gratuïts en la tarifa i el tiquet els descompta dia a dia. Només es cobra el que passa d'eixa quantitat.",
      en: "Yes. Set the free kWh in the rate and the ticket deducts them day by day. Only usage above that amount is charged.",
    },
  },
  {
    q: { es: "¿El control eléctrico va aparte del resto del programa?", ca: "El control elèctric va a banda de la resta del programa?", en: "Is electricity control separate from the rest of the software?" },
    a: {
      es: "Forma parte del mismo software de gestión del camping: la luz queda unida a la parcela, al cliente y a su estancia, y se refleja en los informes de caja.",
      ca: "Forma part del mateix programari de gestió del càmping: la llum queda unida a la parcel·la, al client i a la seua estada, i es reflectix en els informes de caixa.",
      en: "It is part of the same campsite management software: electricity is tied to the pitch, the guest and their stay, and shows up in the cash reports.",
    },
  },
];

const h2 = "text-[30px] leading-[1.1] text-ink sm:text-[38px]";
const lead = "mt-5 text-[16px] leading-relaxed text-ink-soft";
const cell = "px-3 py-4 text-left align-top sm:px-6";

export default async function CampingElectricityPage() {
  const t = await getT();
  const number = new Intl.NumberFormat(t("es-ES", "ca-ES", "en-GB"), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const billed = ticket.reduce((sum, day) => sum + day.billed, 0);

  return (
    <>
      <header className="relative overflow-hidden bg-surface-dark pt-20 text-white sm:pt-24">
        <HeroBackdrop />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 pb-20 sm:px-6 sm:pb-28 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <div>
            <Breadcrumbs path="/software/control-electrico-camping" align="left" className="mb-6" />
            <SplitText
              as="h1"
              trigger="load"
              delay={80}
              text={t<Segment[]>(
                ["Control eléctrico para campings:", { text: "cada kWh, cobrado.", className: "text-shine" }],
                ["Control elèctric per a càmpings:", { text: "cada kWh, cobrat.", className: "text-shine" }],
                ["Campsite electricity control:", { text: "every kWh billed.", className: "text-shine" }],
              )}
              className="mb-6 text-[36px] leading-[1.05] text-white sm:text-[50px] lg:text-[54px]"
            />
            <p className="mb-9 max-w-[48ch] text-[16px] leading-relaxed text-mist-soft sm:text-[17.5px]">
              {t(
                "Mide la luz de cada parcela, cóbrala por kWh o por amperios y enciéndela o córtala desde recepción.",
                "Mesura la llum de cada parcel·la, cobra-la per kWh o per ampers i encén-la o talla-la des de recepció.",
                "Measure the electricity on every pitch, bill it by kWh or by amp, and switch it on or off from reception.",
              )}
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={BOOKING_URL} target="_blank" rel="noopener" data-magnetic className="btn btn-primary">
                {t("Solicita una demo", "Sol·licita una demo", "Request a demo")}
              </a>
              <Link href="/software/gestion-campings" data-magnetic className="btn btn-ghost">
                {t("Ver todo el software", "Veure tot el programari", "See the full software")}
              </Link>
            </div>
          </div>
          <AppScreen
            preload
            src="/software/app-camping-consumo-electrico-parcela.webp"
            width={1920}
            height={1080}
            alt={t(
              "Control eléctrico de una parcela de camping: vatios, amperios, kWh, ticket de consumo y gráfico",
              "Control elèctric d'una parcel·la de càmping: watts, ampers, kWh, tiquet de consum i gràfic",
              "Electricity control for a campsite pitch: watts, amps, kWh, consumption ticket and chart",
            )}
          />
        </div>
      </header>

      <section className="bg-surface py-28 sm:py-36">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <h2 className={h2}>
            {t("La luz de todo el camping, desde recepción", "La llum de tot el càmping, des de recepció", "The whole campsite's electricity, from reception")}
          </h2>
          <dl className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {controls.map((item) => (
              <div key={item.title.es}>
                <dt className="text-[17px] font-semibold text-ink">{t(item.title)}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-ink-soft">{t(item.body)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section-tint py-28 sm:py-36">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <SectionHeading
            eyebrow={t("Tarifas", "Tarifes", "Rates")}
            title={t("Cobra la luz por kWh o con tarifa plana", "Cobra la llum per kWh o amb tarifa plana", "Bill electricity by kWh or at a flat rate")}
          />
          <div className="overflow-hidden rounded-brand border border-line bg-white">
            <table className="w-full border-collapse text-[13.5px] leading-relaxed text-ink-soft sm:text-[15px]">
              <thead>
                <tr className="border-b border-line text-ink">
                  <td className={cell} />
                  <th scope="col" className={`${cell} font-semibold`}>{t("Por kWh", "Per kWh", "By kWh")}</th>
                  <th scope="col" className={`${cell} font-semibold`}>{t("Plana por amperios", "Plana per ampers", "Flat, by amp")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rates.map((row) => (
                  <tr key={row.label.es}>
                    <th scope="row" className={`${cell} font-semibold text-ink`}>{t(row.label)}</th>
                    <td className={cell}>{t(row.kwh)}</td>
                    <td className={cell}>{t(row.amps)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8">
            <AppScreen
              src="/software/app-camping-tarifas-kwh-amperios.webp"
              width={1760}
              height={680}
              wide
              alt={t(
                "Tarifas de electricidad del camping: por kWh con kWh gratuitos y planas de 6, 10 y 16 amperios",
                "Tarifes d'electricitat del càmping: per kWh amb kWh gratuïts i planes de 6, 10 i 16 ampers",
                "Campsite electricity rates: by kWh with free kWh, and flat rates for 6, 10 and 16 amps",
              )}
            />
          </div>
        </div>
      </section>

      <section className="bg-surface py-28 sm:py-36">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-6 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className={h2}>{t("Cómo se calcula el ticket de luz", "Com es calcula el tiquet de llum", "How the electricity ticket is worked out")}</h2>
            <p className={lead}>
              {t(
                "Ejemplo de la demostración, con 2 kWh gratuitos al día, 0,45 € por kWh y 2 € de precio inicial. A cada día se le restan los kWh gratuitos y el resto se cobra.",
                "Exemple de la demostració, amb 2 kWh gratuïts al dia, 0,45 € per kWh i 2 € de preu inicial. A cada dia se li resten els kWh gratuïts i la resta es cobra.",
                "Example from the demo, with 2 free kWh per day, €0.45 per kWh and a €2 starting price. The free kWh are deducted each day and the rest is charged.",
              )}
            </p>
          </div>
          <table className="w-full border-collapse text-[15px] text-ink-soft tabular-nums">
            <thead>
              <tr className="border-b border-line text-ink">
                <th scope="col" className="py-3 text-left font-semibold">{t("Día", "Dia", "Day")}</th>
                <th scope="col" className="py-3 text-right font-semibold">{t("Consumo", "Consum", "Used")}</th>
                <th scope="col" className="py-3 text-right font-semibold">{t("Se cobra", "Es cobra", "Charged")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ticket.map((day, index) => (
                <tr key={index}>
                  <th scope="row" className="py-3 text-left font-normal">{index + 1}</th>
                  <td className="py-3 text-right">{number.format(day.used)} kWh</td>
                  <td className="py-3 text-right">{number.format(day.billed)} kWh</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-line text-ink">
                <th scope="row" className="py-4 text-left font-semibold">Total</th>
                <td colSpan={2} className="py-4 text-right">
                  {number.format(billed)} kWh × {number.format(0.45)} € + {number.format(2)} € ={" "}
                  <strong className="font-semibold whitespace-nowrap">{number.format(billed * 0.45 + 2)} €</strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="bg-surface pb-28 sm:pb-36">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <h2 className={h2}>{t("Contadores Shelly: un canal por parcela", "Comptadors Shelly: un canal per parcel·la", "Shelly meters: one channel per pitch")}</h2>
            <p className={lead}>
              {t(
                "En Ajustes asocias cada parcela a su dispositivo Shelly y a su canal. En la demostración usamos el Shelly Pro 4PM, que mide cuatro parcelas con un solo equipo.",
                "En Ajustos associes cada parcel·la al seu dispositiu Shelly i al seu canal. En la demostració usem el Shelly Pro 4PM, que mesura quatre parcel·les amb un sol equip.",
                "In Settings you link each pitch to its Shelly device and channel. The demo uses the Shelly Pro 4PM, which meters four pitches with a single unit.",
              )}
            </p>
            <Link href="/software/gestion-campings" className="mt-6 inline-block py-2 text-[15px] font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
              {t("Ver el software de gestión de campings completo", "Veure el programari de gestió de càmpings complet", "See the complete campsite management software")}
            </Link>
          </div>
          <AppScreen
            src="/software/app-camping-parcelas-shelly.webp"
            width={1760}
            height={680}
            alt={t(
              "Lista de parcelas del camping con el dispositivo Shelly Pro 4PM y el canal asignado a cada una",
              "Llista de parcel·les del càmping amb el dispositiu Shelly Pro 4PM i el canal assignat a cadascuna",
              "List of campsite pitches with the Shelly Pro 4PM device and channel assigned to each",
            )}
          />
        </div>
      </section>

      <Faq title={t("Dudas sobre la luz en el camping", "Dubtes sobre la llum en el càmping", "Questions about campsite electricity")} items={faqs} />

      <CtaBand
        title={t("¿Vemos cómo cobrar la luz en tu camping?", "Veiem com cobrar la llum en el teu càmping?", "Shall we look at billing electricity at your campsite?")}
        body={t(
          "Te enseñamos el programa con tus parcelas y tus tarifas.",
          "T'ensenyem el programa amb les teues parcel·les i les teues tarifes.",
          "We'll show you the software with your pitches and your rates.",
        )}
        ctaLabel={t("Solicitar una demo", "Sol·licitar una demo", "Request a demo")}
      />
    </>
  );
}
