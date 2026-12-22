import type { connectors } from "@/lib/site";
import type { Localized } from "@/lib/i18n";

// Contenido propio de la página de cada conector (/software/conectores/agora-sage...).
// Nombre, resumen y puntos principales siguen en `connectors`, en site.ts.
const l = (es: string, ca: string, en: string): Localized => ({ es, ca, en });

type Item = { title: Localized; body: Localized };
type ConnectorContent = {
  metaTitle: Localized;
  metaDescription: Localized;
  h1: Localized;
  detailsTitle: Localized;
  details: Item[];
  faqs: { q: Localized; a: Localized }[];
};

const setupFaq = {
  q: l("¿Quién lo instala?", "Qui l'instal·la?", "Who installs it?"),
  a: l(
    "Nosotros. Vemos cómo trabajas, configuramos el conector, lo probamos con tus datos y te acompañamos hasta que funciona solo.",
    "Nosaltres. Veiem com treballes, configurem el connector, el provem amb les teues dades i t'acompanyem fins que funciona sol.",
    "We do. We look at how you work, configure the connector, test it with your data and stay with you until it runs on its own.",
  ),
};
const priceFaq = {
  q: l("¿Cuánto cuesta?", "Quant costa?", "How much does it cost?"),
  a: l(
    "Depende de los locales o empresas que conectes y de cómo tengas configurados los programas. Lo vemos en una llamada y te damos un presupuesto.",
    "Depén dels locals o empreses que connectes i de com tingues configurats els programes. Ho veiem en una telefonada i et donem un pressupost.",
    "It depends on how many venues or companies you connect and how your software is set up. We go through it on a call and give you a quote.",
  ),
};

export const connectorContent: Record<(typeof connectors)[number]["id"], ConnectorContent> = {
  "fourvenues-agora": {
    metaTitle: l("Conector Fourvenues – Ágora TPV", "Connector Fourvenues – Ágora TPV", "Fourvenues – Ágora POS Connector"),
    metaDescription: l(
      "Integra Fourvenues con Ágora: las entradas que vendes online se registran solas como ventas en tu TPV. Caja e informes en un único sitio, sin teclear.",
      "Integra Fourvenues amb Ágora: les entrades que vens en línia es registren soles com a vendes en el teu TPV. Caixa i informes en un únic lloc, sense teclejar.",
      "Integrate Fourvenues with Ágora: tickets sold online are recorded automatically as sales in your POS. Till and reports in one place, no typing.",
    ),
    h1: l("Integración de Fourvenues con Ágora", "Integració de Fourvenues amb Ágora", "Fourvenues and Ágora integration"),
    detailsTitle: l("Taquilla online y barra, en la misma caja", "Taquilla en línia i barra, en la mateixa caixa", "Online tickets and bar sales, in the same till"),
    details: [
      {
        title: l("El problema", "El problema", "The problem"),
        body: l(
          "Las entradas se venden en Fourvenues y las consumiciones en Ágora. Para saber qué ha dejado la noche, alguien tiene que juntar dos informes a mano.",
          "Les entrades es venen en Fourvenues i les consumicions en Ágora. Per a saber què ha deixat la nit, algú ha d'ajuntar dos informes a mà.",
          "Tickets are sold on Fourvenues and drinks on Ágora. To know what the night brought in, someone has to combine two reports by hand.",
        ),
      },
      {
        title: l("Qué hace el conector", "Què fa el connector", "What the connector does"),
        body: l(
          "Cada entrada vendida en Fourvenues se registra automáticamente como venta en Ágora. Los informes del TPV ya incluyen la taquilla.",
          "Cada entrada venuda en Fourvenues es registra automàticament com a venda en Ágora. Els informes del TPV ja inclouen la taquilla.",
          "Every ticket sold on Fourvenues is recorded automatically as a sale in Ágora. Your POS reports already include ticket sales.",
        ),
      },
      {
        title: l("Para quién es", "Per a qui és", "Who it's for"),
        body: l(
          "Discotecas, salas, beach clubs y organizadores de eventos que ya trabajan con los dos programas.",
          "Discoteques, sales, beach clubs i organitzadors d'esdeveniments que ja treballen amb els dos programes.",
          "Nightclubs, venues, beach clubs and event organisers that already use both systems.",
        ),
      },
      {
        title: l("Hasta la contabilidad, si quieres", "Fins a la comptabilitat, si vols", "All the way to your accounts, if you like"),
        body: l(
          "Si añades el conector de Ágora con Sage, la venta de la entrada llega también a tu contabilidad cada día.",
          "Si afiges el connector d'Ágora amb Sage, la venda de l'entrada arriba també a la teua comptabilitat cada dia.",
          "Add the Ágora to Sage connector and the ticket sale also reaches your accounts every day.",
        ),
      },
    ],
    faqs: [
      {
        q: l("¿Tengo que cambiar mi forma de vender entradas?", "He de canviar la meua manera de vendre entrades?", "Do I have to change how I sell tickets?"),
        a: l(
          "No. Sigues vendiendo en Fourvenues y cobrando en Ágora como hasta ahora. El conector trabaja por detrás.",
          "No. Continues venent en Fourvenues i cobrant en Ágora com fins ara. El connector treballa per darrere.",
          "No. You keep selling on Fourvenues and charging on Ágora as you do now. The connector works in the background.",
        ),
      },
      setupFaq,
      priceFaq,
    ],
  },
  "agora-sage": {
    metaTitle: l("Conector Ágora – Sage: ventas del TPV a contabilidad", "Connector Ágora – Sage: del TPV a comptabilitat", "Ágora – Sage Connector: POS to Accounts"),
    metaDescription: l(
      "Conecta tu TPV Ágora con Sage: las ventas llegan a contabilidad cada día de forma automática. Sin exportar, copiar ni transcribir tickets.",
      "Connecta el teu TPV Ágora amb Sage: les vendes arriben a comptabilitat cada dia de manera automàtica. Sense exportar, copiar ni transcriure tiquets.",
      "Connect your Ágora POS to Sage: sales reach your accounts automatically every day. No exporting, copying or transcribing receipts.",
    ),
    h1: l("Conector entre Ágora y Sage", "Connector entre Ágora i Sage", "Ágora to Sage connector"),
    detailsTitle: l("Del cierre de caja al asiento contable", "Del tancament de caixa a l'assentament comptable", "From the till to the ledger"),
    details: [
      {
        title: l("El problema", "El problema", "The problem"),
        body: l(
          "Al terminar el mes, alguien exporta las ventas de Ágora y las vuelve a meter en Sage. Si se equivoca en una cifra, hay que buscarla ticket a ticket.",
          "En acabar el mes, algú exporta les vendes d'Ágora i les torna a introduir en Sage. Si s'equivoca en una xifra, cal buscar-la tiquet a tiquet.",
          "At the end of the month, someone exports Ágora's sales and enters them again in Sage. If one figure is wrong, it has to be tracked down receipt by receipt.",
        ),
      },
      {
        title: l("Qué hace el conector", "Què fa el connector", "What the connector does"),
        body: l(
          "Lleva las ventas de Ágora a Sage todos los días, de forma automática. La contabilidad avanza al ritmo del negocio y no a final de mes.",
          "Porta les vendes d'Ágora a Sage tots els dies, de manera automàtica. La comptabilitat avança al ritme del negoci i no a final de mes.",
          "It takes Ágora's sales to Sage every day, automatically. Your accounts keep pace with the business instead of waiting until month end.",
        ),
      },
      {
        title: l("Para quién es", "Per a qui és", "Who it's for"),
        body: l(
          "Restaurantes, bares, cadenas y comercios que cobran con Ágora y llevan la contabilidad en Sage, en casa o a través de su asesoría.",
          "Restaurants, bars, cadenes i comerços que cobren amb Ágora i porten la comptabilitat en Sage, a casa o a través de la seua assessoria.",
          "Restaurants, bars, chains and shops that use Ágora at the till and keep their accounts in Sage, in-house or through their accountant.",
        ),
      },
      {
        title: l("Entendemos las dos partes", "Entenem les dues parts", "We understand both sides"),
        body: l(
          "Además de hacer el conector somos asesoría contable. Sabemos cómo tiene que llegar una venta para que cuadre.",
          "A més de fer el connector som assessoria comptable. Sabem com ha d'arribar una venda perquè quadre.",
          "As well as building the connector, we are an accounting firm. We know how a sale has to arrive for the books to balance.",
        ),
      },
    ],
    faqs: [
      {
        q: l("¿Funciona con mi versión de Sage?", "Funciona amb la meua versió de Sage?", "Does it work with my version of Sage?"),
        a: l(
          "Dinos qué producto y qué versión usas y te lo confirmamos antes de darte un presupuesto.",
          "Digues-nos quin producte i quina versió uses i t'ho confirmem abans de donar-te un pressupost.",
          "Tell us which product and version you use and we'll confirm before giving you a quote.",
        ),
      },
      {
        q: l("¿Cada cuánto se envían las ventas?", "Cada quant s'envien les vendes?", "How often are sales sent?"),
        a: l("Cada día, de forma automática.", "Cada dia, de manera automàtica.", "Every day, automatically."),
      },
      {
        q: l("Mi contabilidad la lleva una asesoría externa, ¿sirve igual?", "La meua comptabilitat la porta una assessoria externa, servix igual?", "An outside firm does my accounts. Does it still work?"),
        a: l(
          "Sí, si trabaja con Sage. Tu asesoría recibe los datos al día y deja de pedirte listados. Hablamos con ella para configurarlo.",
          "Sí, si treballa amb Sage. La teua assessoria rep les dades al dia i deixa de demanar-te llistats. Parlem amb ella per a configurar-ho.",
          "Yes, if they use Sage. Your accountant gets up-to-date data and stops asking you for reports. We'll speak to them to set it up.",
        ),
      },
      setupFaq,
      priceFaq,
    ],
  },
  "sage-face": {
    metaTitle: l("Conector Sage – FACe: factura electrónica", "Connector Sage – FACe: factura electrònica", "Sage – FACe Connector for E-Invoicing"),
    metaDescription: l(
      "Envía facturas electrónicas a la Administración desde Sage. El conector con FACe evita descargar archivos y subirlos a mano al portal.",
      "Envia factures electròniques a l'Administració des de Sage. El connector amb FACe evita baixar arxius i pujar-los a mà al portal.",
      "Send e-invoices to Spanish public bodies straight from Sage. The FACe connector saves you downloading files and uploading them by hand.",
    ),
    h1: l("Factura electrónica de Sage a FACe", "Factura electrònica de Sage a FACe", "E-invoicing from Sage to FACe"),
    detailsTitle: l("Facturar a la Administración sin pasar por el portal", "Facturar a l'Administració sense passar pel portal", "Invoice public bodies without visiting the portal"),
    details: [
      {
        title: l("El problema", "El problema", "The problem"),
        body: l(
          "Haces la factura en Sage, generas el archivo, entras en FACe, lo subes y anotas el número de registro. Con diez facturas al mes, es una mañana perdida.",
          "Fas la factura en Sage, generes l'arxiu, entres en FACe, el puges i anotes el número de registre. Amb deu factures al mes, és un matí perdut.",
          "You create the invoice in Sage, generate the file, log in to FACe, upload it and note the registration number. With ten invoices a month, that's a morning gone.",
        ),
      },
      {
        title: l("Qué hace el conector", "Què fa el connector", "What the connector does"),
        body: l(
          "La factura sale de Sage y llega a FACe directamente. Menos pasos a mano también significa menos rechazos por errores.",
          "La factura ix de Sage i arriba a FACe directament. Menys passos a mà també significa menys rebutjos per errors.",
          "The invoice leaves Sage and goes straight to FACe. Fewer manual steps also means fewer rejections due to mistakes.",
        ),
      },
      {
        title: l("Para quién es", "Per a qui és", "Who it's for"),
        body: l(
          "Empresas que trabajan para ayuntamientos, diputaciones, colegios, hospitales u otros organismos públicos y facturan con Sage.",
          "Empreses que treballen per a ajuntaments, diputacions, col·legis, hospitals o altres organismes públics i facturen amb Sage.",
          "Businesses that work for town councils, provincial authorities, schools, hospitals or other public bodies and invoice with Sage.",
        ),
      },
    ],
    faqs: [
      {
        q: l("¿Qué es FACe?", "Què és FACe?", "What is FACe?"),
        a: l(
          "Es el punto general de entrada de facturas electrónicas de la Administración General del Estado. Muchas comunidades autónomas y ayuntamientos también reciben las suyas por ahí.",
          "És el punt general d'entrada de factures electròniques de l'Administració General de l'Estat. Moltes comunitats autònomes i ajuntaments també reben les seues per ací.",
          "It is the Spanish central government's general entry point for e-invoices. Many regional governments and town councils also receive theirs through it.",
        ),
      },
      {
        q: l("¿Quién está obligado a facturar por medios electrónicos a la Administración?", "Qui està obligat a facturar per mitjans electrònics a l'Administració?", "Who has to send e-invoices to public bodies?"),
        a: l(
          "Entre otros, las sociedades anónimas y las limitadas. Cada organismo puede dejar fuera las facturas de hasta 5.000 euros, así que conviene comprobarlo con quien te contrata.",
          "Entre d'altres, les societats anònimes i les limitades. Cada organisme pot deixar fora les factures de fins a 5.000 euros, així que convé comprovar-ho amb qui et contracta.",
          "Limited companies (SA and SL), among others. Each body may exempt invoices of up to €5,000, so it's worth checking with whoever hires you.",
        ),
      },
      {
        q: l("¿Funciona con mi versión de Sage?", "Funciona amb la meua versió de Sage?", "Does it work with my version of Sage?"),
        a: l(
          "Dinos qué producto y qué versión usas y te lo confirmamos antes de darte un presupuesto.",
          "Digues-nos quin producte i quina versió uses i t'ho confirmem abans de donar-te un pressupost.",
          "Tell us which product and version you use and we'll confirm before giving you a quote.",
        ),
      },
      setupFaq,
      priceFaq,
    ],
  },
};
