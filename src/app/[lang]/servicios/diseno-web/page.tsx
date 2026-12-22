import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/reveal";
import { DetailRows, RelatedSection, type DetailItem, type DetailLink } from "@/components/detail-sections";
import Link from "@/components/link";
import Faq from "@/components/faq";
import CtaBand from "@/components/sections/cta-band";
import LoopVideo from "@/components/loop-video";
import type { Segment } from "@/components/split-text";
import { BOOKING_URL } from "@/lib/booking";
import { videoSources, webProjects } from "@/lib/web-projects";
import type { Localized } from "@/lib/i18n";
import { getT, pageMetadata } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata("/servicios/diseno-web", {
    title: t(
      "Diseño web a medida en Valencia y la Marina Alta",
      "Disseny web a mida a València i la Marina Alta",
      "Custom Web Design in Valencia and the Marina Alta",
    ),
    description: t(
      "Diseñamos páginas web personalizadas, interactivas y animadas para tu empresa. También nos ocupamos del alojamiento, el mantenimiento y el SEO.",
      "Dissenyem pàgines web personalitzades, interactives i animades per a la teua empresa. També ens ocupem de l'allotjament, el manteniment i el SEO.",
      "We design personalised, interactive and animated websites for your business. We also take care of hosting, maintenance and SEO.",
    ),
  });
}

const services: DetailItem[] = [
  {
    title: { es: "Diseño personalizado", ca: "Disseny personalitzat", en: "Personalised design" },
    body: {
      es: "Partimos de tu marca, tu sector y tus clientes. Los colores, los textos y las animaciones se deciden para tu empresa.",
      ca: "Partim de la teua marca, el teu sector i els teus clients. Els colors, els textos i les animacions es decidixen per a la teua empresa.",
      en: "We start from your brand, your sector and your customers. Colours, copy and animations are all decided for your business.",
    },
  },
  {
    title: { es: "Interacción y animación", ca: "Interacció i animació", en: "Interaction and animation" },
    body: {
      es: "Demostraciones, configuradores, reservas o gráficos en movimiento, cuando ayudan a entender lo que ofreces. Y siempre cómodos en el móvil.",
      ca: "Demostracions, configuradors, reserves o gràfics en moviment, quan ajuden a entendre el que oferixes. I sempre còmodes en el mòbil.",
      en: "Demos, configurators, bookings or moving graphics, whenever they help people understand what you offer. And always comfortable on a phone.",
    },
  },
  {
    title: { es: "Tienda online", ca: "Botiga en línia", en: "Online shop" },
    body: {
      es: "Montamos tu tienda y estudiamos cómo conectarla con tu programa de gestión, para que no tengas que copiar pedidos a mano.",
      ca: "Muntem la teua botiga i estudiem com connectar-la amb el teu programa de gestió, perquè no hages de copiar comandes a mà.",
      en: "We set up your shop and look at how to connect it to your management software, so you don't have to copy orders by hand.",
    },
  },
  {
    title: { es: "SEO", ca: "SEO", en: "SEO" },
    body: {
      es: "Preparamos la estructura, los textos y la velocidad para que Google entienda tu web, y seguimos trabajando el posicionamiento si lo necesitas.",
      ca: "Preparem l'estructura, els textos i la velocitat perquè Google entenga la teua web, i continuem treballant el posicionament si ho necessites.",
      en: "We prepare the structure, copy and speed so Google understands your website, and we keep working on your rankings if you need it.",
    },
  },
  {
    title: { es: "Alojamiento", ca: "Allotjament", en: "Hosting" },
    body: {
      es: "Publicamos tu web y nos ocupamos del servidor, para que no tengas que contratarlo ni entenderlo por tu cuenta.",
      ca: "Publiquem la teua web i ens ocupem del servidor, perquè no hages de contractar-lo ni entendre'l pel teu compte.",
      en: "We publish your website and look after the server, so you don't have to buy it or figure it out yourself.",
    },
  },
  {
    title: { es: "Mantenimiento", ca: "Manteniment", en: "Maintenance" },
    body: {
      es: "Actualizaciones, cambios de contenido y ayuda cuando algo falla. Hablas con las mismas personas que hicieron la web.",
      ca: "Actualitzacions, canvis de contingut i ajuda quan alguna cosa falla. Parles amb les mateixes persones que van fer la web.",
      en: "Updates, content changes and help when something breaks. You talk to the same people who built the website.",
    },
  },
];

const related: DetailLink[] = [
  {
    href: "/servicios/odoo",
    label: { es: "Odoo ERP", ca: "Odoo ERP", en: "Odoo ERP" },
    body: { es: "Para gestionar ventas, stock y facturas en un mismo sistema.", ca: "Per a gestionar vendes, estoc i factures en un mateix sistema.", en: "To run sales, stock and invoicing in one system." },
  },
  {
    href: "/software/conectores",
    label: { es: "Conectores a medida", ca: "Connectors a mida", en: "Custom connectors" },
    body: { es: "Para enlazar los programas que ya usas.", ca: "Per a enllaçar els programes que ja uses.", en: "To link the programs you already use." },
  },
  {
    href: "/servicios/proteccion-del-negocio",
    label: { es: "Ciberseguridad", ca: "Ciberseguretat", en: "Cybersecurity" },
    body: { es: "Para proteger la web, los servidores y los equipos.", ca: "Per a protegir la web, els servidors i els equips.", en: "To protect your website, servers and computers." },
  },
];

const faqs: { q: Localized; a: Localized }[] = [
  {
    q: { es: "¿Cuánto cuesta una página web?", ca: "Quant costa una pàgina web?", en: "How much does a website cost?" },
    a: {
      es: "Depende de las páginas, los idiomas, las animaciones y de si necesitas tienda o reservas. Cuéntanos qué quieres conseguir y te preparamos un presupuesto para tu caso.",
      ca: "Depén de les pàgines, els idiomes, les animacions i de si necessites botiga o reserves. Conta'ns què vols aconseguir i et preparem un pressupost per al teu cas.",
      en: "It depends on the pages, the languages, the animations and whether you need a shop or bookings. Tell us what you want to achieve and we'll prepare a quote for your case.",
    },
  },
  {
    q: { es: "Ya tengo una web. ¿Podéis renovarla?", ca: "Ja tinc una web. Podeu renovar-la?", en: "I already have a website. Can you redesign it?" },
    a: {
      es: "Sí. Revisamos qué funciona y qué no, aprovechamos los contenidos que sirven y redirigimos las direcciones antiguas para conservar en lo posible lo que ya has ganado en Google.",
      ca: "Sí. Revisem què funciona i què no, aprofitem els continguts que servixen i redirigim les adreces antigues per a conservar tant com siga possible el que ja has guanyat en Google.",
      en: "Yes. We review what works and what doesn't, reuse the content that is still useful and redirect the old addresses to keep as much as possible of what you've earned on Google.",
    },
  },
  {
    q: { es: "¿Las animaciones no harán la web más lenta?", ca: "Les animacions no faran la web més lenta?", en: "Won't animations slow the website down?" },
    a: {
      es: "Bien hechas, no tiene por qué. Usamos animaciones ligeras, las probamos en el móvil y las reducimos para quien tiene desactivado el movimiento en su dispositivo.",
      ca: "Ben fetes, no té per què. Usem animacions lleugeres, les provem en el mòbil i les reduïm per a qui té desactivat el moviment en el seu dispositiu.",
      en: "Not if they're done well. We use lightweight animations, test them on phones and tone them down for people who have motion turned off on their device.",
    },
  },
  {
    q: { es: "¿Saldré el primero en Google?", ca: "Eixiré el primer en Google?", en: "Will I be first on Google?" },
    a: {
      es: "Nadie puede garantizarlo. Lo que sí hacemos es preparar bien la web, trabajar las búsquedas que te interesan y revisar contigo cómo evoluciona.",
      ca: "Ningú pot garantir-ho. El que sí que fem és preparar bé la web, treballar les cerques que t'interessen i revisar amb tu com evoluciona.",
      en: "Nobody can guarantee that. What we do is prepare the website properly, work on the searches that matter to you and review progress with you.",
    },
  },
];

export default async function WebDesignPage() {
  const t = await getT();
  return (
    <>
      <PageHero
        path="/servicios/diseno-web"
        service={t("Diseño web a medida", "Disseny web a mida", "Custom web design")}
        eyebrow={t("Diseño web", "Disseny web", "Web design")}
        title={t<Segment[]>(
          ["Páginas web que", { text: "da gusto visitar.", className: "text-shine" }],
          ["Pàgines web que", { text: "dona gust visitar.", className: "text-shine" }],
          ["Websites people", { text: "enjoy visiting.", className: "text-shine" }],
        )}
        lead={t(
          "Diseñamos la tuya a medida, con movimiento y detalles que invitan a quedarse. Tú nos cuentas cómo es tu negocio y nosotros nos ocupamos del resto.",
          "Dissenyem la teua a mida, amb moviment i detalls que conviden a quedar-se. Tu ens contes com és el teu negoci i nosaltres ens ocupem de la resta.",
          "We design yours from scratch, with movement and details that make people want to stay. You tell us about your business and we take care of the rest.",
        )}
      >
        <div className="hero-in relative mt-9 flex flex-wrap justify-center gap-3 px-6" style={{ "--d": "600ms" } as React.CSSProperties}>
          <a href={BOOKING_URL} target="_blank" rel="noopener" data-magnetic className="btn btn-primary">
            {t("Cuéntanos tu idea", "Conta'ns la teua idea", "Tell us your idea")}
          </a>
          <a href="#trabajos" className="btn btn-ghost">
            {t("Ver webs reales", "Veure webs reals", "See real websites")}
          </a>
        </div>
      </PageHero>

      {/* El primer vídeo sube sobre la cabecera: una web real se ve nada más entrar. */}
      <section id="trabajos" className="relative -mt-12 scroll-mt-28 sm:-mt-16 pb-20 sm:pb-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <h2 className="sr-only">{t("Webs que hemos hecho", "Webs que hem fet", "Websites we've made")}</h2>
          <div className="flex flex-col gap-24 sm:gap-32">
            {webProjects.map((project) => (
              <article key={project.name}>
                <Reveal className="relative" direction={project.own ? "up" : "none"}>
                  <LoopVideo
                    sources={videoSources(project.video)}
                    poster={project.poster}
                    sizes="(min-width: 1152px) 1104px, 95vw"
                    eager={!project.own}
                    ratio="16 / 10"
                    address={project.url.replace("https://", "")}
                    label={t(
                      `Recorrido en vídeo por la web de ${project.name}`,
                      `Recorregut en vídeo per la web de ${project.name}`,
                      `Video tour of the ${project.name} website`,
                    )}
                  />
                  {project.mobile && (
                    <Image
                      src={project.mobile}
                      alt={t(`La web de ${project.name} en un móvil`, `La web de ${project.name} en un mòbil`, `${project.name} website on a phone`)}
                      sizes="190px"
                      className="absolute right-6 -bottom-14 hidden w-[17%] rounded-[20px] border-[5px] border-ink shadow-[0_30px_60px_-20px_rgba(11,18,32,.8)] md:block"
                    />
                  )}
                </Reveal>
                <div className={`mt-9 grid grid-cols-1 gap-x-14 gap-y-7 md:mt-10 md:grid-cols-[1.1fr_1fr] ${project.mobile ? "md:pr-[24%]" : ""}`}>
                  <div>
                    <h3 className="text-[28px] leading-tight text-ink sm:text-[34px]">{project.name}</h3>
                    <p className="mt-1 text-[15px] font-semibold text-primary">{t(project.sector)}</p>
                    <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-ink-soft">{t(project.body)}</p>
                  </div>
                  <div>
                    <ul className="border-t border-line">
                      {project.points.map((point) => (
                        <li key={point.es} className="border-b border-line py-3 text-[15px] text-ink">
                          {t(point)}
                        </li>
                      ))}
                    </ul>
                    {project.own ? (
                      <Link href="/" className="btn btn-dark mt-7">
                        {t("Probar la portada", "Provar la portada", "Try the home page")}
                        <span className="btn-arrow" aria-hidden>→</span>
                      </Link>
                    ) : (
                      <a href={project.url} target="_blank" rel="noopener" className="btn btn-dark mt-7">
                        {t(`Visitar ${project.name}`, `Visitar ${project.name}`, `Visit ${project.name}`)}
                        <span className="btn-arrow" aria-hidden>→</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <DetailRows
        eyebrow={t("Qué incluye", "Què inclou", "What we do")}
        title={t("Te ocupas de tu negocio; de la web, nosotros", "Tu t'ocupes del teu negoci; de la web, nosaltres", "You run your business; we'll run the website")}
        body={t(
          "Puedes encargarnos todo o solo la parte que necesites.",
          "Pots encarregar-nos-ho tot o només la part que necessites.",
          "You can hand us everything or just the part you need.",
        )}
        items={services}
      />

      <Faq title={t("Dudas antes de empezar", "Dubtes abans de començar", "Questions before you start")} items={faqs} />

      <RelatedSection
        eyebrow={t("Más allá de la web", "Més enllà de la web", "Beyond the website")}
        title={t("Lo que hay detrás también cuenta", "El que hi ha darrere també compta", "What's behind it matters too")}
        items={related}
      />

      <CtaBand
        title={t("¿Cómo sería tu web?", "Com seria la teua web?", "What would your website be like?")}
        body={t(
          "Cuéntanos a qué te dedicas y qué quieres conseguir. Reserva una reunión gratuita y lo vemos.",
          "Conta'ns a què et dediques i què vols aconseguir. Reserva una reunió gratuïta i ho veem.",
          "Tell us what you do and what you want to achieve. Book a free meeting and we'll go through it.",
        )}
        ctaLabel={t("Reservar reunión", "Reservar reunió", "Book a meeting")}
      />
    </>
  );
}
