"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import Icon from "@/components/icons";
import { useT } from "@/components/lang-provider";
import type { Localized } from "@/lib/i18n";
import type { Mando } from "./empresa-lienzo";
import BotonDemo from "./boton-demo";
import s from "./empresa-3d.module.css";

type Place = { icon: string; place: Localized; app: Localized; body: Localized; steps: Localized[] };

// Mismo orden que `SPOTS` en empresa-escena.ts.
const places: Place[] = [
  {
    icon: "store",
    place: { es: "Tienda", ca: "Botiga", en: "Shop" },
    app: { es: "Ventas y TPV", ca: "Vendes i TPV", en: "Sales and Point of Sale" },
    body: {
      es: "Cada venta, en el mostrador o en la web, queda registrada al momento para toda la empresa.",
      ca: "Cada venda, al mostrador o a la web, queda registrada al moment per a tota l'empresa.",
      en: "Every sale, at the counter or online, is recorded straight away for the whole company.",
    },
    steps: [
      { es: "Marta compra unas zapatillas", ca: "Marta compra unes sabatilles", en: "Marta buys a pair of trainers" },
      { es: "El almacén descuenta un par", ca: "El magatzem descompta un parell", en: "The warehouse takes one pair off" },
      { es: "La oficina ya tiene la factura", ca: "L'oficina ja té la factura", en: "The office already has the invoice" },
    ],
  },
  {
    icon: "inventory",
    place: { es: "Almacén", ca: "Magatzem", en: "Warehouse" },
    app: { es: "Inventario", ca: "Inventari", en: "Inventory" },
    body: {
      es: "Las existencias bajan con cada venta. Sabes qué queda sin ir a contarlo.",
      ca: "Les existències baixen amb cada venda. Saps què queda sense anar a comptar-ho.",
      en: "Stock goes down with every sale. You know what is left without going to count it.",
    },
    steps: [
      { es: "Sale una caja y quedan 3", ca: "Ix una caixa i en queden 3", en: "One box leaves and 3 remain" },
      { es: "La tienda ve lo que queda", ca: "La botiga veu el que queda", en: "The shop sees what is left" },
      { es: "Se prepara el pedido al proveedor", ca: "Es prepara la comanda al proveïdor", en: "The supplier order is prepared" },
    ],
  },
  {
    icon: "purchase",
    place: { es: "Proveedores", ca: "Proveïdors", en: "Suppliers" },
    app: { es: "Compras", ca: "Compres", en: "Purchase" },
    body: {
      es: "Cuando un producto baja del mínimo, el pedido al proveedor se prepara solo.",
      ca: "Quan un producte baixa del mínim, la comanda al proveïdor es prepara sola.",
      en: "When a product drops below its minimum, the supplier order prepares itself.",
    },
    steps: [
      { es: "Se piden 9 cajas al proveedor", ca: "Es demanen 9 caixes al proveïdor", en: "9 boxes are ordered from the supplier" },
      { es: "El almacén las recibe y las suma", ca: "El magatzem les rep i les suma", en: "The warehouse receives and adds them" },
      { es: "La oficina recibe la factura", ca: "L'oficina rep la factura", en: "The office receives the bill" },
    ],
  },
  {
    icon: "manufacturing",
    place: { es: "Taller", ca: "Taller", en: "Workshop" },
    app: { es: "Fabricación", ca: "Fabricació", en: "Manufacturing" },
    body: {
      es: "La orden de trabajo sale del pedido, con sus materiales y sus tiempos.",
      ca: "L'orde de treball ix de la comanda, amb els seus materials i els seus temps.",
      en: "The work order comes from the sales order, with its materials and its times.",
    },
    steps: [
      { es: "Entra una orden de trabajo", ca: "Entra una orde de treball", en: "A work order comes in" },
      { es: "El almacén reserva los materiales", ca: "El magatzem reserva els materials", en: "The warehouse reserves the materials" },
      { es: "La oficina conoce el coste", ca: "L'oficina coneix el cost", en: "The office knows the cost" },
    ],
  },
  {
    icon: "accounting",
    place: { es: "Oficina", ca: "Oficina", en: "Office" },
    app: { es: "Contabilidad", ca: "Comptabilitat", en: "Accounting" },
    body: {
      es: "La factura nace del pedido y llega a la contabilidad sin que nadie la vuelva a teclear.",
      ca: "La factura naix de la comanda i arriba a la comptabilitat sense que ningú la torne a teclejar.",
      en: "The invoice comes from the order and reaches your accounts without anyone retyping it.",
    },
    steps: [
      { es: "La factura sale del pedido", ca: "La factura ix de la comanda", en: "The invoice comes from the order" },
      { es: "El cobro queda apuntado", ca: "El cobrament queda apuntat", en: "The payment is recorded" },
      { es: "La tienda la ve cobrada", ca: "La botiga la veu cobrada", en: "The shop sees it as paid" },
    ],
  },
];

const AUTO_MS = 4500;

// «Seguir un pedido»: mismo orden que `SCENES` en empresa-historia.ts. Cada frase aparece en el
// panel justo cuando los muñecos hacen lo que cuenta.
const story: { place: number; title: Localized; lines: Localized[] }[] = [
  {
    place: 0,
    title: { es: "Marta hace un pedido", ca: "Marta fa una comanda", en: "Marta places an order" },
    lines: [
      { es: "Marta entra en la tienda y pide unas zapatillas", ca: "Marta entra a la botiga i demana unes sabatilles", en: "Marta walks into the shop and asks for some trainers" },
      { es: "El dependiente lo apunta en Odoo", ca: "El dependent ho apunta en Odoo", en: "The shop assistant enters it in Odoo" },
      { es: "Odoo avisa al resto de la empresa", ca: "Odoo avisa la resta de l'empresa", en: "Odoo tells the rest of the company" },
    ],
  },
  {
    place: 1,
    title: { es: "El almacén lo prepara", ca: "El magatzem la prepara", en: "The warehouse gets it ready" },
    lines: [
      { es: "El aviso le llega al mozo al momento", ca: "L'avís li arriba al mosso al moment", en: "The warehouse worker is told straight away" },
      { es: "Coge la caja y Odoo la descuenta", ca: "Agafa la caixa i Odoo la descompta", en: "They pick the box and Odoo takes it off the stock" },
      { es: "La carga en la furgoneta", ca: "La carrega a la furgoneta", en: "They load it into the van" },
    ],
  },
  {
    place: 0,
    title: { es: "Marta lo recibe", ca: "Marta la rep", en: "Marta receives it" },
    lines: [
      { es: "La furgoneta sale hacia Marta", ca: "La furgoneta ix cap a Marta", en: "The van sets off towards Marta" },
      { es: "El mozo le entrega la caja", ca: "El mosso li entrega la caixa", en: "The worker hands over the box" },
      { es: "¡Zapatillas nuevas!", ca: "Sabatilles noves!", en: "New trainers!" },
    ],
  },
  {
    place: 4,
    title: { es: "La factura se hace sola", ca: "La factura es fa sola", en: "The invoice writes itself" },
    lines: [
      { es: "Odoo crea la factura con los datos del pedido", ca: "Odoo crea la factura amb les dades de la comanda", en: "Odoo creates the invoice from the order details" },
      { es: "Los 65 € quedan apuntados como cobrados", ca: "Els 65 € queden apuntats com a cobrats", en: "The €65 is recorded as paid" },
      { es: "En la oficina nadie ha tecleado nada", ca: "A l'oficina ningú ha teclejat res", en: "Nobody in the office has typed a thing" },
    ],
  },
  {
    place: 2,
    title: { es: "Se repone lo vendido", ca: "Es reposa el que s'ha venut", en: "What was sold is replaced" },
    lines: [
      { es: "Quedan pocas: Odoo avisa al proveedor", ca: "En queden poques: Odoo avisa el proveïdor", en: "Stock is low, so Odoo alerts the supplier" },
      { es: "Cargan cajas nuevas en el camión", ca: "Carreguen caixes noves al camió", en: "New boxes are loaded onto the lorry" },
      { es: "El almacén vuelve a estar lleno", ca: "El magatzem torna a estar ple", en: "The warehouse is full again" },
    ],
  },
];

/** Portada «La empresa en 3D». `fallback` se muestra si el navegador no puede con WebGL. */
export default function Empresa3D({ fallback }: { fallback: React.ReactNode }) {
  const t = useT();
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const [near, setNear] = useState(false);
  // Cambia en cada clic: vuelve a contar los pasos aunque se repita edificio.
  const [visit, setVisit] = useState(0);
  // Parada del recorrido (la última, `story.length`, es el final con la vista general).
  const [stop, setStop] = useState<number | null>(null);
  // Frases de la escena que ya han ocurrido.
  const [beats, setBeats] = useState(0);
  const [failed, setFailed] = useState(false);
  // Las ondas dejan de señalar el botón cuando ya se ha seguido un pedido.
  const [followed, setFollowed] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const barsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Mando | null>(null);

  /** El botón pulsado desaparece: el foco pasa al principal de la ficha. */
  function focusMain() {
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("[data-main]")?.focus({ preventScroll: true }));
  }

  function pick(index: number | null) {
    setTouched(true);
    setStop(null);
    setNear(index !== null);
    sceneRef.current?.focus(index);
    if (index === null) return;
    setActive(index);
    setVisit((n) => n + 1);
  }
  function goTo(next: number) {
    const last = next >= story.length;
    setTouched(true);
    setStop(next);
    setBeats(0);
    setNear(!last);
    setVisit((n) => n + 1);
    if (last) {
      sceneRef.current?.focus(null);
      return;
    }
    setActive(story[next].place);
    sceneRef.current?.story(next);
  }
  // La escena marca el ritmo: si se para (fuera de pantalla), el panel también.
  const onStory = useEffectEvent((scene: number, done: number, progress: number) => {
    if (scene !== stop) return;
    if (done !== beats) setBeats(done);
    const bar = barsRef.current?.children[scene] as HTMLElement | undefined;
    bar?.style.setProperty("--k", String(progress));
    if (progress >= 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) goTo(scene + 1);
  });
  const onPick = useEffectEvent(pick);
  // Lo que el visitante haya pulsado mientras se descargaba la escena.
  const start = useEffectEvent(() => {
    if (stop !== null && stop < story.length) sceneRef.current?.story(stop);
    else if (near) sceneRef.current?.focus(active);
    else sceneRef.current?.select(active);
  });

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;
    let cancelled = false;
    // La escena se descarga al acercarse a ella, no al abrir la página.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        load();
      },
      { rootMargin: "700px" },
    );
    io.observe(container);
    const load = () =>
      import("./empresa-lienzo")
        .then(({ montarEscena }) => {
          if (cancelled) return;
          sceneRef.current = montarEscena(container, {
            labels: labelRefs.current,
            onPick: (index) => onPick(index),
            onStory: (scene, done, progress) => onStory(scene, done, progress),
            onFail: () => setFailed(true),
            still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          });
          start();
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    return () => {
      cancelled = true;
      io.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.select(active);
  }, [active]);

  // Visita guiada: pasa de un edificio a otro hasta que el visitante elige uno.
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => {
      if (!document.hidden) setActive((index) => (index + 1) % places.length);
    }, AUTO_MS);
    return () => window.clearTimeout(id);
  }, [active, touched]);

  if (failed) return <div className={s.fallback}>{fallback}</div>;

  const current = places[active];
  return (
    <div className={s.stage} data-near={near || undefined} data-live>
      {/* Avisa de que la maqueta se toca. Dentro de un área o de la historia ya no hace falta. */}
      <p className={s.hint} data-off={near || stop !== null || undefined}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M9 11.5V5a1.75 1.75 0 0 1 3.5 0v5.5m0-.5a1.6 1.6 0 0 1 3.2 0v1m0-.3a1.6 1.6 0 0 1 3.2 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.6-2.2L4 15.1a1.7 1.7 0 0 1 2.5-2.3L9 15" />
        </svg>
        {t("Mapa interactivo: pulsa un edificio o gíralo", "Mapa interactiu: polsa un edifici o gira'l", "Interactive map: tap a building or spin it")}
      </p>
      <div className={s.scene}>
        <div ref={canvasRef} className={s.canvas} aria-hidden />
        <div className={s.labels} role="group" aria-label={t("Áreas de la empresa", "Àrees de l'empresa", "Areas of the company")}>
          {places.map((item, i) => (
            <button
              key={item.icon}
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              type="button"
              className={s.label}
              aria-pressed={i === active}
              onClick={() => pick(i)}
            >
              <Icon name={item.icon} className={s.icon} />
              <span>{t(item.place)}</span>
            </button>
          ))}
        </div>
      </div>
      {/* Todo lo que se pulsa va en la ficha: lejos del menú y siempre en el mismo sitio. */}
      <div ref={panelRef} className={s.panel} aria-live={touched ? "polite" : "off"}>
        {stop !== null && (
          <div ref={barsRef} className={s.stops} aria-hidden>
            {story.map((item, i) => (
              <i key={item.title.es} data-state={i < stop ? "done" : i === stop ? "now" : undefined} />
            ))}
          </div>
        )}
        <div key={`${active}-${visit}`} className={s.panelIn}>
          {stop === null ? (
            <>
              <h2>{t(current.app)}</h2>
              <p className={near ? undefined : s.body}>{t(current.body)}</p>
              {near && (
                <ol className={s.steps}>
                  {current.steps.map((item, i) => (
                    <li key={item.es} style={{ "--i": i } as React.CSSProperties}>
                      <svg viewBox="0 0 20 20" aria-hidden>
                        <circle cx="10" cy="10" r="10" />
                        <path d="M5.8 10.4l2.8 2.8 5.6-6" pathLength={1} />
                      </svg>
                      {t(item)}
                    </li>
                  ))}
                </ol>
              )}
            </>
          ) : stop < story.length ? (
            <>
              <h2>{t(story[stop].title)}</h2>
              <ol className={`${s.steps} ${s.lines}`}>
                {story[stop].lines.map((line, i) => (
                  <li key={line.es} data-on={i < beats || undefined}>
                    <svg viewBox="0 0 20 20" aria-hidden>
                      <circle cx="10" cy="10" r="10" />
                      {/* La frase en curso lleva un punto; las terminadas, una marca. */}
                      {i < beats - 1 || i === 2 ? <path d="M5.8 10.4l2.8 2.8 5.6-6" pathLength={1} /> : <circle className={s.dot} cx="10" cy="10" r="4" />}
                    </svg>
                    {t(line)}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <h2>{t("Pedido entregado", "Comanda entregada", "Order delivered")}</h2>
              <p>
                {t(
                  "Marta tiene sus zapatillas, la factura está cobrada y el almacén, lleno. Y los datos solo se han escrito una vez.",
                  "Marta té les seues sabatilles, la factura està cobrada i el magatzem, ple. I les dades només s'han escrit una vegada.",
                  "Marta has her trainers, the invoice is paid and the warehouse is full. And the details were only entered once.",
                )}
              </p>
            </>
          )}
        </div>
        {near || stop !== null ? (
          <div className={s.controls}>
            {stop !== null ? (
              <button type="button" data-main className={s.next} onClick={() => goTo(stop >= story.length ? 0 : stop + 1)}>
                {stop >= story.length ? t("Verlo otra vez", "Tornar a veure-ho", "Watch again") : t("Siguiente", "Següent", "Next")}
              </button>
            ) : (
              <div className={s.jump}>
                {places.map((item, i) => (
                  <button key={item.icon} type="button" aria-label={t(item.place)} aria-pressed={i === active} onClick={() => pick(i)}>
                    <Icon name={item.icon} className={s.icon} />
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              className={s.back}
              onClick={() => {
                pick(null);
                focusMain();
              }}
            >
              {t("Volver atrás", "Tornar arrere", "Go back")}
            </button>
          </div>
        ) : (
          <div className={s.follow}>
            <BotonDemo
              data-main
              hint={!followed}
              onClick={() => {
                setFollowed(true);
                goTo(0);
                focusMain();
              }}
            >
              {t("Seguir un pedido", "Seguir una comanda", "Follow an order")}
            </BotonDemo>
          </div>
        )}
      </div>
    </div>
  );
}
