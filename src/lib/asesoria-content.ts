import type { Localized } from "@/lib/i18n";

// Contenido ampliado de las páginas de asesoría (/laboral, /fiscal-contable, /economico-financiero).
// Los textos cortos (título, descripción, resumen) siguen en `asesoriaAreas`, en site.ts.
const l = (es: string, ca: string, en: string): Localized => ({ es, ca, en });

type Item = { title: Localized; body: Localized };
type Content = {
  h1: Localized;
  servicesTitle: Localized;
  services: Item[];
  processTitle: Localized;
  process: Item[];
  related: { href: string; label: Localized; body: Localized }[];
  faqs: { q: Localized; a: Localized }[];
};

const zoneFaq = {
  q: l("¿En qué zonas trabajáis?", "En quines zones treballeu?", "Which areas do you cover?"),
  a: l(
    "Tenemos oficinas en Gata de Gorgos y en Valencia. Atendemos a empresas, autónomos y particulares de la Marina Alta (Dénia, Xàbia, Calp, Pego…), la Safor y Valencia. La mayor parte de la documentación se puede enviar sin desplazarse.",
    "Tenim oficines a Gata de Gorgos i a València. Atenem empreses, autònoms i particulars de la Marina Alta (Dénia, Xàbia, Calp, Pego…), la Safor i València. La major part de la documentació es pot enviar sense desplaçar-se.",
    "We have offices in Gata de Gorgos and Valencia. We work with businesses, self-employed people and individuals in the Marina Alta (Dénia, Xàbia/Jávea, Calp, Pego…), La Safor and Valencia. Most paperwork can be sent without travelling.",
  ),
};

const links = {
  laboral: {
    href: "/laboral",
    label: l("Asesoría laboral", "Assessoria laboral", "Employment and payroll advisory"),
    body: l("Nóminas, contratos y Seguridad Social de tu equipo.", "Nòmines, contractes i Seguretat Social del teu equip.", "Payroll, contracts and Social Security for your team."),
  },
  fiscal: {
    href: "/fiscal-contable",
    label: l("Asesoría fiscal y contable", "Assessoria fiscal i comptable", "Tax and accounting advisory"),
    body: l("Impuestos y contabilidad, con tus cuentas al día.", "Impostos i comptabilitat, amb els teus comptes al dia.", "Taxes and bookkeeping, with your accounts up to date."),
  },
  economico: {
    href: "/economico-financiero",
    label: l("Asesoría económico-financiera", "Assessoria economicofinancera", "Financial advisory"),
    body: l("Financiación, tesorería y creación de empresas.", "Finançament, tresoreria i creació d'empreses.", "Financing, cash flow and company formation."),
  },
  odoo: {
    href: "/servicios/odoo",
    label: l("Implantación de Odoo ERP", "Implantació d'Odoo ERP", "Odoo ERP implementation"),
    body: l("Facturas, compras y contabilidad en un solo programa.", "Factures, compres i comptabilitat en un sol programa.", "Invoices, purchasing and accounts in a single system."),
  },
  eptime: {
    href: "/software/control-de-fichajes",
    label: l("Control de fichajes con EpTime", "Control de fitxatges amb EpTime", "Time tracking with EpTime"),
    body: l("Tu equipo ficha desde el móvil o el ordenador, y las horas quedan registradas.", "El teu equip fitxa des del mòbil o l'ordinador, i les hores queden registrades.", "Your team clocks in from a phone or computer, and the hours are recorded."),
  },
  conectores: {
    href: "/software/conectores",
    label: l("Conectores con Sage y FACe", "Connectors amb Sage i FACe", "Sage and FACe connectors"),
    body: l("Las ventas y las facturas llegan a contabilidad sin teclearlas otra vez.", "Les vendes i les factures arriben a comptabilitat sense tornar-les a teclejar.", "Sales and invoices reach your accounts without being typed again."),
  },
};

export const asesoriaContent: Record<"laboral" | "fiscal-contable" | "economico-financiero", Content> = {
  laboral: {
    h1: l("Asesoría laboral para empresas y autónomos", "Assessoria laboral per a empreses i autònoms", "Payroll and employment advice for businesses in Spain"),
    servicesTitle: l("Qué llevamos por ti", "Què portem per tu", "What we take care of"),
    services: [
      {
        title: l("Nóminas y seguros sociales", "Nòmines i assegurances socials", "Payroll and Social Security contributions"),
        body: l(
          "Calculamos las nóminas de cada mes, las cotizaciones a la Seguridad Social y las retenciones de IRPF de tu plantilla, con sus declaraciones trimestrales y el resumen anual.",
          "Calculem les nòmines de cada mes, les cotitzacions a la Seguretat Social i les retencions d'IRPF de la teua plantilla, amb les seues declaracions trimestrals i el resum anual.",
          "We calculate monthly payslips, Social Security contributions and income tax withholdings (IRPF) for your staff, along with the quarterly returns and the annual summary.",
        ),
      },
      {
        title: l("Contratos de trabajo", "Contractes de treball", "Employment contracts"),
        body: l(
          "Te ayudamos a elegir la modalidad que encaja con el puesto, redactamos el contrato y lo comunicamos al servicio público de empleo. También las prórrogas y los cambios de condiciones.",
          "T'ajudem a triar la modalitat que encaixa amb el lloc de treball, redactem el contracte i el comuniquem al servei públic d'ocupació. També les pròrrogues i els canvis de condicions.",
          "We help you choose the type of contract that suits the job, draft it and register it with the public employment service. We also handle extensions and changes to conditions.",
        ),
      },
      {
        title: l("Altas, bajas y variaciones", "Altes, baixes i variacions", "Registrations, leavers and changes"),
        body: l(
          "Tramitamos en la Seguridad Social cada incorporación, cada salida y cada cambio de jornada, dentro de plazo.",
          "Tramitem en la Seguretat Social cada incorporació, cada eixida i cada canvi de jornada, dins de termini.",
          "We process every new starter, every leaver and every change in working hours with Social Security, within the deadline.",
        ),
      },
      {
        title: l("Fin de contrato y finiquitos", "Fi de contracte i quitances", "Contract terminations and final pay"),
        body: l(
          "Cuando alguien se va, preparamos la documentación y el cálculo de lo que le corresponde. Mejor consultarlo antes de comunicarlo: evita errores difíciles de corregir después.",
          "Quan algú se'n va, preparem la documentació i el càlcul del que li correspon. Millor consultar-ho abans de comunicar-ho: evita errors difícils de corregir després.",
          "When someone leaves, we prepare the paperwork and work out what they are owed. It's best to ask us before giving notice: it avoids mistakes that are hard to fix later.",
        ),
      },
      {
        title: l("Consultas de Recursos Humanos", "Consultes de Recursos Humans", "HR queries"),
        body: l(
          "Vacaciones, permisos, bajas médicas, horarios o convenio colectivo. Resolvemos la duda concreta sin que tengas que contratar todo el servicio.",
          "Vacances, permisos, baixes mèdiques, horaris o conveni col·lectiu. Resolem el dubte concret sense que hages de contractar tot el servei.",
          "Holidays, leave, sick leave, schedules or the collective agreement. We answer the specific question without you having to sign up for the full service.",
        ),
      },
      {
        title: l("Administración de personal externalizada", "Administració de personal externalitzada", "Outsourced personnel administration"),
        body: l(
          "Si no tienes departamento de personal, lo asumimos completo. Tú nos cuentas qué ha cambiado este mes y nosotros nos ocupamos del resto.",
          "Si no tens departament de personal, l'assumim complet. Tu ens contes què ha canviat este mes i nosaltres ens ocupem de la resta.",
          "If you have no HR department, we take it on in full. You tell us what has changed this month and we do the rest.",
        ),
      },
    ],
    processTitle: l("Cómo empezamos", "Com comencem", "How we get started"),
    process: [
      {
        title: l("Vemos tu situación", "Veiem la teua situació", "We look at where you stand"),
        body: l("Cuántas personas sois, qué convenio aplicas, qué contratos hay y qué te preocupa.", "Quantes persones sou, quin conveni apliques, quins contractes hi ha i què et preocupa.", "How many of you there are, which collective agreement applies, what contracts exist and what worries you."),
      },
      {
        title: l("Recogemos la documentación", "Arrepleguem la documentació", "We gather the paperwork"),
        body: l("Contratos, últimas nóminas y datos de cotización. Si vienes de otra asesoría, te decimos exactamente qué pedir.", "Contractes, últimes nòmines i dades de cotització. Si véns d'una altra assessoria, et diem exactament què demanar.", "Contracts, recent payslips and contribution data. If you are moving from another firm, we tell you exactly what to ask for."),
      },
      {
        title: l("Fijamos el calendario del mes", "Fixem el calendari del mes", "We set the monthly calendar"),
        body: l("Acordamos hasta qué día nos envías las novedades y cuándo recibes las nóminas.", "Acordem fins a quin dia ens envies les novetats i quan reps les nòmines.", "We agree on when you send us any changes and when you receive the payslips."),
      },
    ],
    related: [links.eptime, links.fiscal, links.economico],
    faqs: [
      {
        q: l("¿Qué hace falta para contratar a mi primer trabajador?", "Què cal per a contractar el meu primer treballador?", "What do I need to hire my first employee?"),
        a: l(
          "Primero hay que inscribir tu empresa en la Seguridad Social para tener un código de cuenta de cotización. Después se da de alta al trabajador antes de que empiece y se comunica el contrato. Lo tramitamos nosotros; avísanos con unos días de margen.",
          "Primer cal inscriure la teua empresa en la Seguretat Social per a tindre un codi de compte de cotització. Després es dona d'alta el treballador abans que comence i es comunica el contracte. Ho tramitem nosaltres; avisa'ns amb uns dies de marge.",
          "First your business has to be registered with Social Security to get an employer contribution code. Then the employee is registered before their first day and the contract is reported. We handle it all; just give us a few days' notice.",
        ),
      },
      {
        q: l("¿Es obligatorio registrar la jornada de los trabajadores?", "És obligatori registrar la jornada dels treballadors?", "Is it compulsory to record working hours?"),
        a: l(
          "Sí. En España las empresas deben registrar cada día la hora de inicio y de fin de la jornada de su plantilla y conservar los registros cuatro años. Se puede hacer con EpTime, nuestra app de fichajes.",
          "Sí. A Espanya les empreses han de registrar cada dia l'hora d'inici i de fi de la jornada de la seua plantilla i conservar els registres quatre anys. Es pot fer amb EpTime, la nostra app de fitxatges.",
          "Yes. In Spain, companies must record each employee's daily start and finish times and keep the records for four years. You can do it with EpTime, our time tracking app.",
        ),
      },
      {
        q: l("¿Puedo cambiar de asesoría laboral a mitad de año?", "Puc canviar d'assessoria laboral a mitjan any?", "Can I change payroll provider mid-year?"),
        a: l(
          "Sí. Lo más cómodo es hacerlo a principio de mes, con las nóminas anteriores cerradas. Te damos la lista de documentos que tienes que pedir a tu asesoría actual.",
          "Sí. El més còmode és fer-ho a principi de mes, amb les nòmines anteriors tancades. Et donem la llista de documents que has de demanar a la teua assessoria actual.",
          "Yes. It's easiest at the start of a month, once the previous payroll is closed. We give you the list of documents to request from your current provider.",
        ),
      },
      {
        q: l("¿Puedo contratar solo las nóminas?", "Puc contractar només les nòmines?", "Can I sign up for payroll only?"),
        a: l(
          "Sí. Trabajamos desde consultas puntuales hasta la gestión completa del personal, así que puedes empezar por las nóminas y ampliar cuando lo necesites.",
          "Sí. Treballem des de consultes puntuals fins a la gestió completa del personal, així que pots començar per les nòmines i ampliar quan ho necessites.",
          "Yes. We work on anything from one-off queries to full personnel management, so you can start with payroll and add more when you need it.",
        ),
      },
      {
        q: l("¿Cuánto cuesta la asesoría laboral?", "Quant costa l'assessoria laboral?", "How much does it cost?"),
        a: l(
          "Depende de cuántas personas tienes en plantilla y de cuántos movimientos hay al mes. Cuéntanos tu caso y te damos un presupuesto sin compromiso.",
          "Depén de quantes persones tens en plantilla i de quants moviments hi ha al mes. Conta'ns el teu cas i et donem un pressupost sense compromís.",
          "It depends on how many people you employ and how many changes there are each month. Tell us about your case and we'll give you a quote with no obligation.",
        ),
      },
      zoneFaq,
    ],
  },
  "fiscal-contable": {
    h1: l("Asesoría fiscal y contable para empresas y autónomos", "Assessoria fiscal i comptable per a empreses i autònoms", "Tax and accounting advice for businesses in Spain"),
    servicesTitle: l("Impuestos y cuentas, sin sorpresas", "Impostos i comptes, sense sorpreses", "Taxes and accounts, with no surprises"),
    services: [
      {
        title: l("IVA", "IVA", "VAT (IVA)"),
        body: l(
          "Preparamos y presentamos las declaraciones trimestrales (modelo 303) y el resumen anual (modelo 390), además de las operaciones con otros países de la Unión Europea.",
          "Preparem i presentem les declaracions trimestrals (model 303) i el resum anual (model 390), a més de les operacions amb altres països de la Unió Europea.",
          "We prepare and file quarterly returns (form 303) and the annual summary (form 390), as well as transactions with other EU countries.",
        ),
      },
      {
        title: l("IRPF de autónomos y retenciones", "IRPF d'autònoms i retencions", "Income tax for the self-employed and withholdings"),
        body: l(
          "Pagos fraccionados, retenciones a trabajadores y profesionales, y retenciones del alquiler del local. Cada trimestre sabes cuánto toca pagar antes de que llegue el cargo.",
          "Pagaments fraccionats, retencions a treballadors i professionals, i retencions del lloguer del local. Cada trimestre saps quant toca pagar abans que arribe el càrrec.",
          "Instalment payments, withholdings for employees and professionals, and withholdings on business premises rent. Each quarter you know how much is due before it is charged.",
        ),
      },
      {
        title: l("Impuesto sobre Sociedades", "Impost sobre Societats", "Corporate income tax"),
        body: l(
          "La declaración anual y sus pagos a cuenta, revisando antes del cierre qué gastos y deducciones puedes aplicar.",
          "La declaració anual i els seus pagaments a compte, revisant abans del tancament quines despeses i deduccions pots aplicar.",
          "The annual return and its advance payments, checking before year-end which expenses and deductions you can apply.",
        ),
      },
      {
        title: l("Contabilidad y cuentas anuales", "Comptabilitat i comptes anuals", "Bookkeeping and annual accounts"),
        body: l(
          "Llevamos la contabilidad durante el año, no solo al final, y preparamos las cuentas anuales y los libros para el Registro Mercantil.",
          "Portem la comptabilitat durant l'any, no només al final, i preparem els comptes anuals i els llibres per al Registre Mercantil.",
          "We keep your books throughout the year, not just at the end, and prepare the annual accounts and ledgers for the Companies Registry.",
        ),
      },
      {
        title: l("Declaración de la renta", "Declaració de la renda", "Personal income tax return"),
        body: l(
          "Para particulares y autónomos: revisamos el borrador de Hacienda en lugar de darlo por bueno y comprobamos las deducciones estatales y las de la Comunitat Valenciana.",
          "Per a particulars i autònoms: revisem l'esborrany d'Hisenda en lloc de donar-lo per bo i comprovem les deduccions estatals i les de la Comunitat Valenciana.",
          "For individuals and the self-employed: we check the tax agency's draft rather than taking it as read, and review both national and Valencian Community deductions.",
        ),
      },
      {
        title: l("Tus cuentas, siempre a la vista", "Els teus comptes, sempre a la vista", "Your accounts, always in view"),
        body: l(
          "Tienes acceso permanente al estado de tu empresa. Trabajamos con el software adecuado para cada caso y, si usas Odoo, todo está en el mismo sistema.",
          "Tens accés permanent a l'estat de la teua empresa. Treballem amb el programari adequat per a cada cas i, si uses Odoo, tot està en el mateix sistema.",
          "You have permanent access to your company's figures. We use the right software for each case and, if you use Odoo, everything is in the same system.",
        ),
      },
    ],
    processTitle: l("Cómo empezamos", "Com comencem", "How we get started"),
    process: [
      {
        title: l("Revisamos lo que hay", "Revisem el que hi ha", "We review what's there"),
        body: l("Impuestos presentados, contabilidad y obligaciones pendientes. Así sabemos de dónde partimos.", "Impostos presentats, comptabilitat i obligacions pendents. Així sabem d'on partim.", "Returns filed, bookkeeping and outstanding obligations, so we know the starting point."),
      },
      {
        title: l("Acordamos cómo nos llegan las facturas", "Acordem com ens arriben les factures", "We agree how invoices reach us"),
        body: l("Por correo, desde tu programa o directamente en Odoo. Lo que te suponga menos trabajo.", "Per correu, des del teu programa o directament en Odoo. El que et supose menys faena.", "By email, from your own software or directly in Odoo. Whatever means less work for you."),
      },
      {
        title: l("Cerramos cada trimestre contigo", "Tanquem cada trimestre amb tu", "We close each quarter with you"),
        body: l("Te explicamos el resultado y lo que vas a pagar, con palabras normales.", "T'expliquem el resultat i el que pagaràs, amb paraules normals.", "We explain the result and what you will pay, in plain language."),
      },
    ],
    related: [links.odoo, links.conectores, links.laboral],
    faqs: [
      {
        q: l("¿Qué impuestos paga un autónomo cada trimestre?", "Quins impostos paga un autònom cada trimestre?", "Which taxes does a self-employed person pay each quarter?"),
        a: l(
          "Lo habitual es el IVA y el pago fraccionado del IRPF. Si tienes trabajadores o pagas alquiler por el local, se suman las retenciones. Hay actividades exentas de IVA o con regímenes especiales, por eso revisamos cada caso.",
          "L'habitual és l'IVA i el pagament fraccionat de l'IRPF. Si tens treballadors o pagues lloguer pel local, s'hi sumen les retencions. Hi ha activitats exemptes d'IVA o amb règims especials, per això revisem cada cas.",
          "Usually VAT and the income tax instalment. If you have employees or rent premises, withholdings are added. Some activities are VAT-exempt or under special schemes, so we check each case.",
        ),
      },
      {
        q: l("¿Qué documentación tengo que enviaros?", "Quina documentació us he d'enviar?", "What paperwork do I need to send you?"),
        a: l(
          "Las facturas emitidas y recibidas, los movimientos del banco y los recibos que correspondan, como alquiler, seguros o préstamos. Si usas un programa de gestión, podemos sacar los datos de ahí.",
          "Les factures emeses i rebudes, els moviments del banc i els rebuts que corresponguen, com lloguer, assegurances o préstecs. Si uses un programa de gestió, podem traure les dades d'allí.",
          "Invoices issued and received, bank transactions and any relevant receipts, such as rent, insurance or loans. If you use management software, we can take the data from there.",
        ),
      },
      {
        q: l("¿Me ayudáis con VERI*FACTU y la factura electrónica?", "M'ajudeu amb VERI*FACTU i la factura electrònica?", "Can you help with VERI*FACTU and e-invoicing?"),
        a: l(
          "Sí. Vemos qué te afecta, si tu programa de facturación está preparado y qué cambiar si no lo está. Los plazos se han movido varias veces, así que lo revisamos con la norma vigente en ese momento.",
          "Sí. Veiem què t'afecta, si el teu programa de facturació està preparat i què canviar si no ho està. Els terminis s'han mogut diverses vegades, així que ho revisem amb la norma vigent en eixe moment.",
          "Yes. We look at what applies to you, whether your invoicing software is ready and what to change if it isn't. The deadlines have moved several times, so we check against the rules in force at the time.",
        ),
      },
      {
        q: l("¿Puedo cambiar de asesoría a mitad de ejercicio?", "Puc canviar d'assessoria a mitjan exercici?", "Can I change accountant mid-year?"),
        a: l(
          "Sí. Lo más sencillo es hacerlo al terminar un trimestre. Necesitaremos los impuestos presentados y la contabilidad hasta la fecha; te decimos qué pedir.",
          "Sí. El més senzill és fer-ho en acabar un trimestre. Necessitarem els impostos presentats i la comptabilitat fins a la data; et diem què demanar.",
          "Yes. It's simplest at the end of a quarter. We will need the returns filed and the books to date; we tell you what to ask for.",
        ),
      },
      {
        q: l("¿Cuánto cuesta una asesoría fiscal y contable?", "Quant costa una assessoria fiscal i comptable?", "How much does tax and accounting advice cost?"),
        a: l(
          "Depende de si eres autónomo o sociedad y del número de facturas y movimientos. Tras una primera conversación gratuita te damos un presupuesto.",
          "Depén de si eres autònom o societat i del nombre de factures i moviments. Després d'una primera conversa gratuïta et donem un pressupost.",
          "It depends on whether you are self-employed or a company, and on the number of invoices and transactions. After a free first conversation we give you a quote.",
        ),
      },
      zoneFaq,
    ],
  },
  "economico-financiero": {
    h1: l("Asesoría económica y financiera para tu empresa", "Assessoria econòmica i financera per a la teua empresa", "Financial advice for your business"),
    servicesTitle: l("Decidir con los números delante", "Decidir amb els números davant", "Decide with the figures in front of you"),
    services: [
      {
        title: l("Financiación", "Finançament", "Financing"),
        body: l(
          "Vemos cuánto necesitas, para qué y qué puedes devolver, y comparamos las opciones pensando en tu interés y no en el de quien presta.",
          "Veiem quant necessites, per a què i què pots tornar, i comparem les opcions pensant en el teu interés i no en el de qui presta.",
          "We look at how much you need, what for and what you can repay, and compare the options with your interests in mind, not the lender's.",
        ),
      },
      {
        title: l("Tesorería, cobros y pagos", "Tresoreria, cobraments i pagaments", "Cash flow, collections and payments"),
        body: l(
          "Una empresa puede vender bien y quedarse sin liquidez. Ordenamos los vencimientos para que veas con tiempo los meses difíciles.",
          "Una empresa pot vendre bé i quedar-se sense liquiditat. Ordenem els venciments perquè veges amb temps els mesos difícils.",
          "A business can sell well and still run out of cash. We organise due dates so you see the difficult months coming.",
        ),
      },
      {
        title: l("Planificación económica", "Planificació econòmica", "Financial planning"),
        body: l(
          "Previsión de ingresos y gastos, y qué pasa si contratas, compras maquinaria o abres otro local.",
          "Previsió d'ingressos i despeses, i què passa si contractes, compres maquinària o obris un altre local.",
          "Income and expense forecasts, and what happens if you hire, buy machinery or open another site.",
        ),
      },
      {
        title: l("Alta de autónomos", "Alta d'autònoms", "Registering as self-employed"),
        body: l(
          "Como Punto de Atención al Emprendedor (PAE), tramitamos tu alta de forma telemática y te explicamos qué obligaciones tendrás desde el primer mes.",
          "Com a Punt d'Atenció a l'Emprenedor (PAE), tramitem la teua alta de manera telemàtica i t'expliquem quines obligacions tindràs des del primer mes.",
          "As an Entrepreneur Support Point (PAE), we process your registration online and explain your obligations from the first month.",
        ),
      },
      {
        title: l("Constitución de sociedades", "Constitució de societats", "Company formation"),
        body: l(
          "Te acompañamos desde la elección de la forma jurídica hasta tener la sociedad lista para facturar. Podemos constituirla en 48 horas.",
          "T'acompanyem des de l'elecció de la forma jurídica fins a tindre la societat preparada per a facturar. Podem constituir-la en 48 hores.",
          "We support you from choosing the legal form to having a company ready to invoice. We can set it up in 48 hours.",
        ),
      },
    ],
    processTitle: l("Cómo trabajamos", "Com treballem", "How we work"),
    process: [
      {
        title: l("Escuchamos qué quieres decidir", "Escoltem què vols decidir", "We listen to what you need to decide"),
        body: l("Pedir un préstamo, crecer, ordenar deudas o empezar un negocio. Cada caso pide números distintos.", "Demanar un préstec, créixer, ordenar deutes o començar un negoci. Cada cas demana números diferents.", "Applying for a loan, growing, sorting out debts or starting a business. Each case calls for different figures."),
      },
      {
        title: l("Analizamos tus cuentas", "Analitzem els teus comptes", "We analyse your accounts"),
        body: l("Miramos ingresos, gastos, deudas y vencimientos reales, no estimaciones optimistas.", "Mirem ingressos, despeses, deutes i venciments reals, no estimacions optimistes.", "We look at real income, costs, debts and due dates, not optimistic estimates."),
      },
      {
        title: l("Te damos opciones claras", "Et donem opcions clares", "We give you clear options"),
        body: l("Con sus ventajas, su coste y su riesgo. La decisión es tuya.", "Amb els seus avantatges, el seu cost i el seu risc. La decisió és teua.", "With their advantages, cost and risk. The decision is yours."),
      },
    ],
    related: [links.fiscal, links.laboral, links.odoo],
    faqs: [
      {
        q: l("¿Qué es un Punto de Atención al Emprendedor (PAE)?", "Què és un Punt d'Atenció a l'Emprenedor (PAE)?", "What is an Entrepreneur Support Point (PAE)?"),
        a: l(
          "Es una oficina reconocida para informar a quien quiere montar un negocio y tramitar por internet su alta como autónomo o la creación de su sociedad, sin que tenga que ir organismo por organismo. EPSIG es PAE.",
          "És una oficina reconeguda per a informar qui vol muntar un negoci i tramitar per internet la seua alta com a autònom o la creació de la seua societat, sense que haja d'anar organisme per organisme. EPSIG és PAE.",
          "It is an office recognised to advise people starting a business and to process online their self-employed registration or company formation, without having to visit each public body. EPSIG is a PAE.",
        ),
      },
      {
        q: l("¿Me conviene ser autónomo o crear una sociedad?", "Em convé ser autònom o crear una societat?", "Should I be self-employed or set up a company?"),
        a: l(
          "Depende de lo que esperas ganar, del riesgo de la actividad y de si empiezas con socios. Un autónomo tiene menos trámites; en una sociedad limitada la responsabilidad queda, en general, limitada a lo aportado. Lo calculamos con tus números.",
          "Depén del que esperes guanyar, del risc de l'activitat i de si comences amb socis. Un autònom té menys tràmits; en una societat limitada la responsabilitat queda, en general, limitada al que s'ha aportat. Ho calculem amb els teus números.",
          "It depends on expected earnings, the risk of the activity and whether you have partners. Being self-employed means less paperwork; in a limited company, liability is generally limited to what was contributed. We work it out with your figures.",
        ),
      },
      {
        q: l("¿Qué quiere decir que el asesoramiento es imparcial?", "Què vol dir que l'assessorament és imparcial?", "What does impartial advice mean?"),
        a: l(
          "Que analizamos tu situación para asesorarte en tu beneficio, no en el de un banco ni en el de otros terceros.",
          "Que analitzem la teua situació per a assessorar-te en el teu benefici, no en el d'un banc ni en el d'altres tercers.",
          "It means we analyse your situation to advise you in your own interest, not that of a bank or any other third party.",
        ),
      },
      {
        q: l("¿Trabajáis también con particulares?", "Treballeu també amb particulars?", "Do you also work with individuals?"),
        a: l(
          "Sí. Asesoramos a empresas, autónomos y particulares.",
          "Sí. Assessorem empreses, autònoms i particulars.",
          "Yes. We advise businesses, self-employed people and individuals.",
        ),
      },
      zoneFaq,
    ],
  },
};
