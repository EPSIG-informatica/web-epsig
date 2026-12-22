import type { Localized } from "@/lib/i18n";

// Páginas de Odoo por zona (/servicios/odoo/valencia...). Cada una cuenta algo propio de su zona:
// si se añade otra, que no sea la misma página con el nombre cambiado (Google las descarta).
const l = (es: string, ca: string, en: string): Localized => ({ es, ca, en });

type Item = { title: Localized; body: Localized };
export type OdooZone = {
  slug: string;
  name: Localized;
  linkLabel: Localized;
  linkBody: Localized;
  metaTitle: Localized;
  metaDescription: Localized;
  h1: Localized;
  lead: Localized;
  needsTitle: Localized;
  needsBody: Localized;
  needs: Item[];
  workTitle: Localized;
  work: Item[];
  faqs: { q: Localized; a: Localized }[];
};

export const odooZones: OdooZone[] = [
  {
    slug: "valencia",
    name: l("Odoo en Valencia", "Odoo a València", "Odoo in Valencia"),
    linkLabel: l("Partner Odoo en Valencia", "Partner Odoo a València", "Odoo partner in Valencia"),
    linkBody: l("Oficina en la avenida Blasco Ibáñez, para empresas de la ciudad y su área.", "Oficina a l'avinguda Blasco Ibáñez, per a empreses de la ciutat i la seua àrea.", "Office on Avenida Blasco Ibáñez, for businesses in the city and its surroundings."),
    metaTitle: l("Partner Odoo en Valencia: implantación de ERP", "Partner Odoo a València: implantació d'ERP", "Odoo Partner in Valencia: ERP Implementation"),
    metaDescription: l(
      "Partner oficial de Odoo con oficina en Valencia. Implantamos ventas, stock, fabricación y contabilidad en tu pyme, con asesoría propia. Diagnóstico gratuito.",
      "Partner oficial d'Odoo amb oficina a València. Implantem vendes, estoc, fabricació i comptabilitat en la teua pime, amb assessoria pròpia. Diagnòstic gratuït.",
      "Official Odoo partner with an office in Valencia. We implement sales, stock, manufacturing and accounting for SMEs. Free initial assessment.",
    ),
    h1: l("Partner Odoo en Valencia para pymes", "Partner Odoo a València per a pimes", "Your Odoo partner in Valencia"),
    lead: l(
      "Implantamos Odoo ERP en empresas de Valencia y su área metropolitana desde nuestra oficina de la avenida Blasco Ibáñez. Somos partner oficial y también asesoría, así que hablamos de procesos y de cuentas.",
      "Implantem Odoo ERP en empreses de València i la seua àrea metropolitana des de la nostra oficina de l'avinguda Blasco Ibáñez. Som partner oficial i també assessoria, així que parlem de processos i de comptes.",
      "We implement Odoo ERP for businesses in Valencia and its metropolitan area from our office on Avenida Blasco Ibáñez. We are an official partner and an advisory firm too, so we talk processes and accounts.",
    ),
    needsTitle: l("Lo que Odoo resuelve en una pyme valenciana", "El que Odoo resol en una pime valenciana", "What Odoo solves for a Valencian SME"),
    needsBody: l(
      "Industria, distribución, comercio y servicios comparten problema: cada departamento con su programa.",
      "Indústria, distribució, comerç i serveis compartixen problema: cada departament amb el seu programa.",
      "Manufacturing, distribution, retail and services share one problem: every department has its own software.",
    ),
    needs: [
      {
        title: l("Industria y talleres", "Indústria i tallers", "Manufacturers and workshops"),
        body: l(
          "Listas de materiales, órdenes de producción y trazabilidad por lote. Al confirmar un pedido sabes si hay material o hay que comprarlo.",
          "Llistes de materials, ordres de producció i traçabilitat per lot. En confirmar una comanda saps si hi ha material o cal comprar-lo.",
          "Bills of materials, production orders and batch traceability. When you confirm an order, you know whether the material is there or has to be bought.",
        ),
      },
      {
        title: l("Distribución y almacén", "Distribució i magatzem", "Distribution and warehousing"),
        body: l(
          "Varios almacenes, ubicaciones y reposición automática, con el stock descontado en cada albarán y no a final de semana.",
          "Diversos magatzems, ubicacions i reposició automàtica, amb l'estoc descomptat en cada albarà i no a final de setmana.",
          "Several warehouses, locations and automatic replenishment, with stock deducted on each delivery note rather than at the end of the week.",
        ),
      },
      {
        title: l("Comercio con tienda y web", "Comerç amb botiga i web", "Shops selling in store and online"),
        body: l(
          "El punto de venta y la tienda online comparten existencias, precios y clientes.",
          "El punt de venda i la botiga en línia compartixen existències, preus i clients.",
          "The point of sale and the online shop share stock, prices and customers.",
        ),
      },
      {
        title: l("Empresas de servicios", "Empreses de serveis", "Service companies"),
        body: l(
          "Proyectos, horas y facturación conectados, para saber qué trabajos dejan margen y cuáles no.",
          "Projectes, hores i facturació connectats, per a saber quins treballs deixen marge i quins no.",
          "Projects, hours and invoicing linked together, so you know which jobs make money and which don't.",
        ),
      },
    ],
    workTitle: l("Cómo trabajamos en Valencia", "Com treballem a València", "How we work in Valencia"),
    work: [
      {
        title: l("Primera reunión en tu empresa o en la nuestra", "Primera reunió en la teua empresa o en la nostra", "First meeting at your place or ours"),
        body: l("Vemos cómo entra un pedido y por cuántas manos pasa hasta que se cobra. Ahí suele estar el problema.", "Veiem com entra una comanda i per quantes mans passa fins que es cobra. Ací sol estar el problema.", "We see how an order comes in and how many hands it passes through before it's paid. That's usually where the problem is."),
      },
      {
        title: l("Implantación por fases", "Implantació per fases", "Implementation in phases"),
        body: l("Empezamos por lo que más tiempo os quita y dejamos el resto para cuando el equipo ya se maneja.", "Comencem pel que més temps vos lleva i deixem la resta per a quan l'equip ja s'hi maneja.", "We start with whatever takes up most of your time and leave the rest until the team is comfortable."),
      },
      {
        title: l("Soporte con quien lo ha montado", "Suport amb qui ho ha muntat", "Support from the people who set it up"),
        body: l("Las dudas del día a día las resuelve el mismo equipo que conoce tu configuración.", "Els dubtes del dia a dia els resol el mateix equip que coneix la teua configuració.", "Day-to-day questions are answered by the same team that knows your setup."),
      },
    ],
    faqs: [
      {
        q: l("¿Dónde está vuestra oficina de Valencia?", "On està la vostra oficina de València?", "Where is your Valencia office?"),
        a: l(
          "En la avenida Blasco Ibáñez 153. Conviene reservar la reunión antes para que te atienda la persona adecuada.",
          "A l'avinguda Blasco Ibáñez 153. Convé reservar la reunió abans perquè t'atenga la persona adequada.",
          "At Avenida Blasco Ibáñez 153. It's best to book the meeting first so the right person is there to see you.",
        ),
      },
      {
        q: l("¿Podéis continuar una implantación de Odoo que empezó otro partner?", "Podeu continuar una implantació d'Odoo que va començar un altre partner?", "Can you take over an Odoo implementation started by someone else?"),
        a: l(
          "Lo estudiamos. Primero revisamos la versión, los módulos instalados y lo que se ha programado a medida, y te decimos qué se puede aprovechar.",
          "Ho estudiem. Primer revisem la versió, els mòduls instal·lats i el que s'ha programat a mida, i et diem què es pot aprofitar.",
          "We'll look into it. First we review the version, the installed modules and any custom development, and tell you what can be kept.",
        ),
      },
      {
        q: l("¿Podéis llevar también la contabilidad?", "Podeu portar també la comptabilitat?", "Can you do the accounts as well?"),
        a: l(
          "Sí. Además de implantar Odoo somos asesoría fiscal, contable y laboral, y podemos trabajar directamente sobre tu Odoo.",
          "Sí. A més d'implantar Odoo som assessoria fiscal, comptable i laboral, i podem treballar directament sobre el teu Odoo.",
          "Yes. As well as implementing Odoo, we are a tax, accounting and payroll firm, and we can work directly in your Odoo.",
        ),
      },
    ],
  },
  {
    slug: "alicante",
    name: l("Odoo en Alicante", "Odoo a Alacant", "Odoo in Alicante"),
    linkLabel: l("Implantación de Odoo en Alicante", "Implantació d'Odoo a Alacant", "Odoo implementation in Alicante"),
    linkBody: l("Para empresas de la provincia, desde nuestra oficina de Gata de Gorgos.", "Per a empreses de la província, des de la nostra oficina de Gata de Gorgos.", "For businesses across the province, from our Gata de Gorgos office."),
    metaTitle: l("Implantación de Odoo en Alicante: partner oficial", "Implantació d'Odoo a Alacant: partner oficial", "Odoo Implementation in Alicante"),
    metaDescription: l(
      "Implantamos Odoo ERP en empresas de la provincia de Alicante: migración desde tu programa actual, configuración, formación y soporte. Partner oficial de Odoo.",
      "Implantem Odoo ERP en empreses de la província d'Alacant: migració des del teu programa actual, configuració, formació i suport. Partner oficial d'Odoo.",
      "We implement Odoo ERP for businesses in Alicante province: data migration, configuration, training and support from an official Odoo partner.",
    ),
    h1: l("Implantación de Odoo en Alicante", "Implantació d'Odoo a Alacant", "Odoo implementation in Alicante"),
    lead: l(
      "Pasamos tu empresa de las hojas de cálculo y los programas sueltos a Odoo, con los datos migrados y el equipo formado. Tenemos la oficina en la provincia, en Gata de Gorgos.",
      "Passem la teua empresa dels fulls de càlcul i els programes solts a Odoo, amb les dades migrades i l'equip format. Tenim l'oficina a la província, a Gata de Gorgos.",
      "We move your business from spreadsheets and separate programs to Odoo, with your data migrated and your team trained. Our office is in the province, in Gata de Gorgos.",
    ),
    needsTitle: l("De tu programa actual a Odoo", "Del teu programa actual a Odoo", "From your current software to Odoo"),
    needsBody: l(
      "Cambiar de programa da respeto. Estas son las partes de la implantación que más preocupan y cómo las tratamos.",
      "Canviar de programa fa respecte. Estes són les parts de la implantació que més preocupen i com les tractem.",
      "Changing software is daunting. These are the parts of an implementation people worry about most, and how we handle them.",
    ),
    needs: [
      {
        title: l("Los datos que ya tienes", "Les dades que ja tens", "The data you already have"),
        body: l(
          "Traemos clientes, proveedores, artículos y tarifas. Antes los limpiamos contigo: migrar duplicados solo traslada el desorden.",
          "Portem clients, proveïdors, articles i tarifes. Abans les netegem amb tu: migrar duplicats només trasllada el desordre.",
          "We bring across customers, suppliers, products and price lists. We clean them up with you first: migrating duplicates only moves the mess.",
        ),
      },
      {
        title: l("El día del cambio", "El dia del canvi", "The day you switch"),
        body: l(
          "Elegimos la fecha contigo, evitando campañas y cierres, y hacemos una prueba completa antes con tus propios datos.",
          "Triem la data amb tu, evitant campanyes i tancaments, i fem abans una prova completa amb les teues pròpies dades.",
          "We choose the date with you, avoiding peak season and period closes, and run a full test beforehand with your own data.",
        ),
      },
      {
        title: l("La gente que lo va a usar", "La gent que l'usarà", "The people who will use it"),
        body: l(
          "Cada persona aprende lo que necesita para su puesto, con pedidos y facturas reales de la empresa.",
          "Cada persona aprén el que necessita per al seu lloc, amb comandes i factures reals de l'empresa.",
          "Each person learns what they need for their job, using the company's real orders and invoices.",
        ),
      },
      {
        title: l("Los programas que no quieres dejar", "Els programes que no vols deixar", "The software you don't want to give up"),
        body: l(
          "Si dependes de un TPV, una web o un programa sectorial, estudiamos cómo conectarlo con Odoo en lugar de obligarte a cambiarlo.",
          "Si depens d'un TPV, una web o un programa sectorial, estudiem com connectar-lo amb Odoo en lloc d'obligar-te a canviar-lo.",
          "If you rely on a POS, a website or industry software, we look at how to connect it to Odoo rather than force you to replace it.",
        ),
      },
    ],
    workTitle: l("Presencial cuando importa, remoto el resto", "Presencial quan importa, remot la resta", "On site when it matters, remote the rest of the time"),
    work: [
      {
        title: l("Visita al empezar", "Visita en començar", "A visit at the start"),
        body: l("Conocer el almacén, la tienda o la oficina ahorra semanas de malentendidos.", "Conéixer el magatzem, la botiga o l'oficina estalvia setmanes de malentesos.", "Seeing the warehouse, shop or office saves weeks of misunderstandings."),
      },
      {
        title: l("Configuración en remoto", "Configuració en remot", "Remote configuration"),
        body: l("Avanzamos sin interrumpiros y os enseñamos cada parte por videollamada para que la validéis.", "Avancem sense interrompre-vos i vos ensenyem cada part per videotelefonada perquè la valideu.", "We make progress without interrupting you and show you each part by video call for you to approve."),
      },
      {
        title: l("Acompañamiento en el arranque", "Acompanyament en l'arrancada", "Support at go-live"),
        body: l("Los primeros días surgen las dudas de verdad. Estamos pendientes para resolverlas en el momento.", "Els primers dies sorgixen els dubtes de veritat. Estem pendents per a resoldre'ls al moment.", "The real questions come up in the first few days. We're on hand to answer them there and then."),
      },
    ],
    faqs: [
      {
        q: l("¿Trabajáis en toda la provincia de Alicante?", "Treballeu en tota la província d'Alacant?", "Do you work across the whole province?"),
        a: l(
          "Sí. La oficina está en Gata de Gorgos, en la Marina Alta. Con el resto de la provincia combinamos visitas y trabajo en remoto.",
          "Sí. L'oficina està a Gata de Gorgos, a la Marina Alta. Amb la resta de la província combinem visites i treball en remot.",
          "Yes. Our office is in Gata de Gorgos, in the Marina Alta. For the rest of the province we combine visits and remote work.",
        ),
      },
      {
        q: l("¿Tengo que parar la empresa para cambiar a Odoo?", "He de parar l'empresa per a canviar a Odoo?", "Do I have to stop work to switch to Odoo?"),
        a: l(
          "No. Preparamos Odoo en paralelo mientras seguís con vuestro programa y hacemos el cambio cuando ya está probado.",
          "No. Preparem Odoo en paral·lel mentre continueu amb el vostre programa i fem el canvi quan ja està provat.",
          "No. We prepare Odoo in parallel while you carry on with your current software, and switch once it has been tested.",
        ),
      },
      {
        q: l("¿Qué pasa con mis facturas y mi contabilidad antiguas?", "Què passa amb les meues factures i la meua comptabilitat antigues?", "What happens to my old invoices and accounts?"),
        a: l(
          "Debes conservarlas igualmente. Podemos traer los saldos y lo que os haga falta consultar a menudo, y dejar el histórico completo accesible en el programa anterior o exportado.",
          "Les has de conservar igualment. Podem portar els saldos i el que vos calga consultar sovint, i deixar l'històric complet accessible en el programa anterior o exportat.",
          "You still have to keep them. We can bring across balances and whatever you consult often, and leave the full history available in the old software or as an export.",
        ),
      },
    ],
  },
  {
    slug: "marina-alta",
    name: l("Odoo en la Marina Alta", "Odoo a la Marina Alta", "Odoo in the Marina Alta"),
    linkLabel: l("Odoo en Dénia, Xàbia y la Marina Alta", "Odoo a Dénia, Xàbia i la Marina Alta", "Odoo in Dénia, Jávea and the Marina Alta"),
    linkBody: l("Nuestra comarca: podemos estar en tu empresa sin organizar un viaje.", "La nostra comarca: podem estar en la teua empresa sense organitzar un viatge.", "Our home area: we can be at your business without planning a trip."),
    metaTitle: l("Odoo en Dénia, Xàbia y la Marina Alta", "Odoo a Dénia, Xàbia i la Marina Alta", "Odoo in Dénia, Jávea and the Marina Alta"),
    metaDescription: l(
      "Partner oficial de Odoo en la Marina Alta, con oficina en Gata de Gorgos. ERP para comercios, hostelería, reformas y servicios de Dénia, Xàbia, Calp y Pego.",
      "Partner oficial d'Odoo a la Marina Alta, amb oficina a Gata de Gorgos. ERP per a comerços, hostaleria, reformes i serveis de Dénia, Xàbia, Calp i Pego.",
      "Official Odoo partner in the Marina Alta, based in Gata de Gorgos. ERP for shops, hospitality, trades and services in Dénia, Jávea, Calp and Pego.",
    ),
    h1: l("Odoo en Dénia, Xàbia y toda la Marina Alta", "Odoo a Dénia, Xàbia i tota la Marina Alta", "Odoo in Dénia, Jávea and across the Marina Alta"),
    lead: l(
      "Estamos en Gata de Gorgos y conocemos cómo se trabaja aquí: temporada alta, clientes de media Europa y equipos que cambian de tamaño en verano. Implantamos Odoo pensando en eso.",
      "Estem a Gata de Gorgos i coneixem com es treballa ací: temporada alta, clients de mitja Europa i equips que canvien de grandària a l'estiu. Implantem Odoo pensant en això.",
      "We're in Gata de Gorgos and know how things work here: a busy high season, customers from half of Europe and teams that change size in summer. We implement Odoo with that in mind.",
    ),
    needsTitle: l("Pensado para los negocios de la comarca", "Pensat per als negocis de la comarca", "Designed for local businesses"),
    needsBody: l(
      "Lo que más nos importa resolver cambia según el tipo de negocio.",
      "El que més ens importa resoldre canvia segons el tipus de negoci.",
      "What matters most depends on the kind of business.",
    ),
    needs: [
      {
        title: l("Hostelería y restauración", "Hostaleria i restauració", "Hotels and restaurants"),
        body: l(
          "TPV, compras a proveedores y personal de temporada en un mismo sitio. Al cerrar el día ves la caja sin pasarla a otra hoja.",
          "TPV, compres a proveïdors i personal de temporada en un mateix lloc. En tancar el dia veus la caixa sense passar-la a un altre full.",
          "POS, supplier orders and seasonal staff in one place. At the end of the day you see the takings without copying them to another sheet.",
        ),
      },
      {
        title: l("Comercio", "Comerç", "Shops"),
        body: l(
          "Existencias al día en tienda y almacén, para no quedarte sin género en agosto ni con exceso en noviembre.",
          "Existències al dia en botiga i magatzem, per a no quedar-te sense gènere a l'agost ni amb excés al novembre.",
          "Up-to-date stock in shop and storeroom, so you don't run out in August or overstock in November.",
        ),
      },
      {
        title: l("Reformas, instalaciones y mantenimiento", "Reformes, instal·lacions i manteniment", "Building, installation and maintenance trades"),
        body: l(
          "Presupuesto, materiales, horas y factura de cada trabajo, juntos. Sabes si ese trabajo ha dejado dinero.",
          "Pressupost, materials, hores i factura de cada treball, junts. Saps si eixe treball ha deixat diners.",
          "Quote, materials, hours and invoice for each job, all together. You know whether that job made money.",
        ),
      },
      {
        title: l("Clientes extranjeros", "Clients estrangers", "International customers"),
        body: l(
          "Odoo permite enviar presupuestos y facturas en el idioma de cada cliente, sin plantillas aparte.",
          "Odoo permet enviar pressupostos i factures en l'idioma de cada client, sense plantilles a banda.",
          "Odoo lets you send quotes and invoices in each customer's language, with no separate templates.",
        ),
      },
    ],
    workTitle: l("La ventaja de tenernos cerca", "L'avantatge de tindre'ns prop", "The advantage of having us nearby"),
    work: [
      {
        title: l("Nos vemos en persona", "Ens veiem en persona", "We meet in person"),
        body: l("Atendemos Dénia, Xàbia, Calp, Pego y el resto de la comarca desde Gata de Gorgos.", "Atenem Dénia, Xàbia, Calp, Pego i la resta de la comarca des de Gata de Gorgos.", "We cover Dénia, Jávea, Calp, Pego and the rest of the area from Gata de Gorgos."),
      },
      {
        title: l("Implantamos fuera de temporada", "Implantem fora de temporada", "We implement off-season"),
        body: l("Si tu verano es intenso, planificamos el cambio para los meses tranquilos.", "Si el teu estiu és intens, planifiquem el canvi per als mesos tranquils.", "If your summer is hectic, we plan the switch for the quieter months."),
      },
      {
        title: l("En valenciano, castellano o inglés", "En valencià, castellà o anglés", "In English, Spanish or Valencian"),
        body: l("Hablamos el idioma de tu equipo, también al formarlo.", "Parlem l'idioma del teu equip, també en formar-lo.", "We speak your team's language, including during training."),
      },
    ],
    faqs: [
      {
        q: l("¿Vais a la empresa o es todo online?", "Aneu a l'empresa o és tot en línia?", "Do you come to us or is it all online?"),
        a: l(
          "Vamos. Estar en la comarca nos permite reunirnos en tu negocio, sobre todo al empezar y en el arranque. Lo que se resuelve antes en remoto, se hace en remoto.",
          "Hi anem. Estar a la comarca ens permet reunir-nos en el teu negoci, sobretot en començar i en l'arrancada. El que es resol abans en remot, es fa en remot.",
          "We come to you. Being local means we can meet at your business, especially at the start and at go-live. Whatever is quicker remotely is done remotely.",
        ),
      },
      {
        q: l("Tengo un negocio pequeño, ¿tiene sentido Odoo?", "Tinc un negoci menut, té sentit Odoo?", "I run a small business. Does Odoo make sense?"),
        a: l(
          "Si apuntas lo mismo en dos o tres sitios, probablemente sí. Se puede empezar solo con facturación y clientes. Si no te compensa, te lo diremos.",
          "Si apuntes el mateix en dos o tres llocs, probablement sí. Es pot començar només amb facturació i clients. Si no et compensa, t'ho direm.",
          "If you write the same thing down in two or three places, probably yes. You can start with just invoicing and customers. If it isn't worth it, we'll tell you.",
        ),
      },
      {
        q: l("¿Atendéis también la Safor?", "Ateneu també la Safor?", "Do you cover La Safor too?"),
        a: l(
          "Sí, trabajamos también con empresas de Gandia, Oliva y el resto de la Safor.",
          "Sí, treballem també amb empreses de Gandia, Oliva i la resta de la Safor.",
          "Yes, we also work with businesses in Gandia, Oliva and the rest of La Safor.",
        ),
      },
    ],
  },
];
