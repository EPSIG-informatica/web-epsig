"use client";

import BotonDemo from "./boton-demo";
import CaosVentanas from "./caos-ventanas";
import Detalle from "./pedido-detalle";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import Icon from "@/components/icons";
import { useT } from "@/components/lang-provider";
import type { Localized } from "@/lib/i18n";
import s from "./pedido-vivo.module.css";

/**
 * Portada «Del caos al pedido vivo».
 * 1. Caos: ventanas que se abren solas y se multiplican al cerrarlas (caos-ventanas.tsx).
 * 2. «Ordenar mi empresa»: aparece el sistema.
 * 3. Cada pedido es un cometa: recorre la órbita (ventas, almacén, factura e ingresos) y vuelve al
 *    núcleo convertido en dinero. «Hora punta» lanza diez seguidos.
 * 4. Cada área se abre para verla por dentro, y el mínimo de existencias se puede cambiar.
 * Si el visitante no toca nada, la demostración avanza sola unas pocas veces.
 */

type Phase = "chaos" | "sorting" | "system";
type Station = "hub" | "sales" | "stock" | "invoice" | "income";

export type Product = { name: Localized; price: number };
type Shop = {
  id: string;
  icon: string;
  label: Localized;
  products: Product[];
  /** IVA incluido en los precios, en %. */
  vat: number;
  /** Ingresos del día al empezar. */
  base: number;
};

const shops: Shop[] = [
  {
    id: "tienda",
    icon: "store",
    label: { es: "Tienda", ca: "Botiga", en: "Shop" },
    products: [
      { name: { es: "Zapatillas", ca: "Sabatilles", en: "Trainers" }, price: 65 },
      { name: { es: "Mochila", ca: "Motxilla", en: "Backpack" }, price: 48 },
      { name: { es: "Chaqueta", ca: "Jaqueta", en: "Jacket" }, price: 90 },
    ],
    vat: 21,
    base: 480,
  },
  {
    id: "restaurante",
    icon: "cup",
    label: { es: "Restaurante", ca: "Restaurant", en: "Restaurant" },
    products: [
      { name: { es: "Paella", ca: "Paella", en: "Paella" }, price: 72 },
      { name: { es: "Menú", ca: "Menú", en: "Set menu" }, price: 18 },
      { name: { es: "Tarta", ca: "Tarta", en: "Cake" }, price: 24 },
    ],
    vat: 10,
    base: 610,
  },
  {
    id: "taller",
    icon: "factory",
    label: { es: "Taller", ca: "Taller", en: "Garage" },
    products: [
      { name: { es: "Neumáticos", ca: "Pneumàtics", en: "Tyres" }, price: 320 },
      { name: { es: "Batería", ca: "Bateria", en: "Battery" }, price: 110 },
      { name: { es: "Frenos", ca: "Frens", en: "Brakes" }, price: 180 },
    ],
    vat: 21,
    base: 940,
  },
];

const customers = ["Marta", "Vicent", "Laia", "Jordi", "Carmen", "Pau", "Empar", "Toni"];
export const SLOTS = 6;
const START_STOCK = [4, 5, 3];
const START_MIN = [2, 2, 2];
const RUSH = 10;
const BARS = [38, 55, 46, 68, 60, 74];

// Ángulo de cada área en la órbita, en el sentido de las agujas del reloj desde arriba a la izquierda.
const ANGLE: Record<Exclude<Station, "hub">, number> = { sales: -135, stock: -45, invoice: 45, income: 135 };
const TRAIL = 5;

/** `stage`: 1 confirmado, 2 preparado, 3 facturado, 4 cobrado. */
export type Order = { id: number; customer: string; product: number; price: number; stage: number };
export type Detail = "sales" | "stock" | "invoice" | "income";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function PedidoVivo() {
  const t = useT();
  const [phase, setPhase] = useState<Phase>("chaos");
  const [shopIndex, setShopIndex] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stock, setStock] = useState(START_STOCK);
  const [minimum, setMinimum] = useState(START_MIN);
  const [restocking, setRestocking] = useState<boolean[]>([false, false, false]);
  const [sold, setSold] = useState([0, 0, 0]);
  const [done, setDone] = useState({ orders: 0, tasks: 0 });
  const [news, setNews] = useState<{ id: number; text: Localized } | null>(null);
  const [lit, setLit] = useState<Station | null>(null);
  const [rush, setRush] = useState(false);
  const [detail, setDetail] = useState<Detail | null>(null);
  // Qué botón señalan las ondas: primero el pedido y, cuando ya se ha probado, la hora punta.
  // Los círculos laten hasta que se abre alguno.
  const [opened, setOpened] = useState(false);
  const [hint, setHint] = useState<"order" | "rush" | null>("order");

  const stageRef = useRef<HTMLDivElement>(null);
  const flightRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<HTMLSpanElement>(null);
  // Datos que leen los recorridos en marcha sin volver a pintar.
  const live = useRef({
    run: 0,
    seq: 0,
    flying: 0,
    news: 0,
    stock: [...START_STOCK],
    minimum: [...START_MIN],
    restocking: [false, false, false],
    rush: false,
    touched: false,
    visible: false,
  });

  const shop = shops[shopIndex];
  const eur = (value: number, decimals = 0) => {
    const [whole, cents] = value.toFixed(decimals).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+$)/g, t.lang === "en" ? "," : ".");
    const text = cents ? `${grouped}${t.lang === "en" ? "." : ","}${cents}` : grouped;
    return t.lang === "en" ? `€${text}` : `${text} €`;
  };

  /* ---------- Recorrido de un pedido ---------- */
  /** Fotogramas de un punto que va de un sitio a otro por la órbita. Radio 0 es el núcleo. */
  const orbitFrames = useCallback((from: Station, to: Station, steps: number) => {
    const orbit = orbitRef.current;
    const mark = orbit?.querySelector<HTMLElement>('[data-station="sales"]');
    if (!orbit || !mark) return null;
    const cx = orbit.offsetWidth / 2;
    const cy = orbit.offsetHeight / 2;
    // El área de ventas está a 45°: de su posición salen los dos radios.
    const rx = (cx - mark.offsetLeft - mark.offsetWidth / 2) * Math.SQRT2;
    const ry = (cy - mark.offsetTop - mark.offsetHeight / 2) * Math.SQRT2;
    const a = from === "hub" ? ANGLE.sales - 150 : ANGLE[from];
    const b = to === "hub" ? ANGLE.income + 150 : ANGLE[to];
    return Array.from({ length: steps + 1 }, (_, i) => {
      const k = i / steps;
      const angle = ((a + (b - a) * k) * Math.PI) / 180;
      const radius = from === "hub" ? Math.sin((k * Math.PI) / 2) : to === "hub" ? Math.cos((k * Math.PI) / 2) : 1;
      const x = cx + Math.cos(angle) * rx * radius;
      const y = cy + Math.sin(angle) * ry * radius;
      // Más grande por delante que por detrás: la órbita se ve inclinada.
      return { x, y, depth: 0.92 + Math.sin(angle) * radius * 0.2 };
    });
  }, []);

  const fly = useCallback(
    async (from: Station, to: Station, icon: number) => {
      const layer = flightRef.current;
      const model = tokenRef.current;
      const points = orbitFrames(from, to, 20);
      if (!layer || !model || !points || reducedMotion()) return;
      const duration = live.current.rush ? 420 : 720;
      const pieces = Array.from({ length: TRAIL + 1 }, (_, n) => {
        const piece = n ? document.createElement("i") : (model.children[icon].cloneNode(true) as HTMLElement);
        if (n) piece.className = s.tail;
        layer.appendChild(piece);
        const size = n ? 1 - n * 0.14 : 1;
        const frames = points.map((p, i) => ({
          transform: `translate(-50%, -50%) translate3d(${p.x}px, ${p.y}px, 0) scale(${p.depth * size})`,
          opacity: i === 0 || i === points.length - 1 ? 0 : n ? 0.75 - n * 0.12 : 1,
        }));
        const flight = piece.animate(frames, { duration, delay: n * duration * 0.055, easing: "cubic-bezier(0.55, 0, 0.3, 1)", fill: "both" });
        void flight.finished.then(
          () => piece.remove(),
          () => piece.remove(),
        );
        return flight;
      });
      await pieces[0].finished.catch(() => {});
    },
    [orbitFrames],
  );

  // Puntos de luz que recorren la órbita sin parar: dejan claro que las áreas están unidas.
  useEffect(() => {
    const orbit = orbitRef.current;
    if (phase !== "system" || !orbit || reducedMotion()) return;
    let dots: HTMLElement[] = [];
    const draw = () => {
      dots.forEach((dot) => dot.remove());
      const arcs = (["sales", "stock", "invoice"] as const).map((name, i) => orbitFrames(name, (["stock", "invoice", "income"] as const)[i], 12) ?? []);
      // El tramo que cierra la vuelta (ingresos → ventas) es el opuesto al de almacén → factura.
      const closing = arcs[1].map((p) => ({ x: orbit.offsetWidth - p.x, y: orbit.offsetHeight - p.y }));
      const path = [...arcs.flat(), ...closing];
      dots = Array.from({ length: 8 }, (_, n) => {
        const dot = document.createElement("i");
        dot.className = s.mote;
        orbit.prepend(dot);
        dot.animate(
          path.map((p) => ({ transform: `translate(-50%, -50%) translate3d(${p.x}px, ${p.y}px, 0)` })),
          { duration: 16000, delay: -n * 2000, iterations: Infinity },
        );
        return dot;
      });
    };
    const ro = new ResizeObserver(draw);
    ro.observe(orbit);
    return () => {
      ro.disconnect();
      dots.forEach((dot) => dot.remove());
    };
  }, [phase, orbitFrames]);

  const tell = useCallback((text: Localized) => setNews({ id: ++live.current.news, text }), []);

  /** Pide al proveedor si un producto ha llegado a su mínimo. */
  const checkMinimum = useCallback(
    (product: number) => {
      const l = live.current;
      const run = l.run;
      if (l.restocking[product] || l.stock[product] > l.minimum[product]) return;
      l.restocking[product] = true;
      setRestocking([...l.restocking]);
      setDone((d) => ({ ...d, tasks: d.tasks + 1 }));
      const { name } = shops[shopIndex].products[product];
      tell({ es: `${name.es}: pedido al proveedor enviado`, ca: `${name.ca}: comanda al proveïdor enviada`, en: `${name.en}: supplier order sent` });
      void wait(l.rush ? 1100 : 2600).then(() => {
        if (live.current.run !== run) return;
        l.restocking[product] = false;
        l.stock[product] = SLOTS;
        setStock([...l.stock]);
        setRestocking([...l.restocking]);
      });
    },
    [shopIndex, tell],
  );

  const placeOrder = useCallback(
    async (chosen?: number) => {
      const l = live.current;
      if (!l.rush && l.flying >= 4) return;
      const run = l.run;
      const alive = () => live.current.run === run;
      const pause = (ms: number) => wait(l.rush ? ms * 0.35 : ms);
      const id = ++l.seq;
      const product = chosen ?? (id - 1) % 3;
      const { price } = shops[shopIndex].products[product];
      const customer = customers[id % customers.length];
      const task = (n: number) => setDone((d) => ({ ...d, tasks: d.tasks + n }));
      const reach = (stage: number) => setOrders((list) => list.map((o) => (o.id === id ? { ...o, stage } : o)));
      l.flying += 1;

      await fly("hub", "sales", 0);
      if (!alive()) return;
      setLit("sales");
      setOrders((list) => [{ id, customer, product, price, stage: 1 }, ...list].slice(0, 40));
      setDone((d) => ({ orders: d.orders + 1, tasks: d.tasks + 1 }));
      tell({ es: `Pedido de ${customer} registrado`, ca: `Comanda de ${customer} registrada`, en: `${customer}'s order recorded` });
      await pause(380);
      await fly("sales", "stock", 1);
      // Sin existencias, el pedido espera a que llegue el proveedor.
      while (alive() && l.stock[product] === 0) {
        checkMinimum(product);
        await wait(150);
      }
      if (!alive()) return;
      setLit("stock");
      l.stock[product] -= 1;
      setStock([...l.stock]);
      reach(2);
      task(2); // descontar existencias y preparar la entrega
      tell({ es: "Existencias al día y entrega preparada", ca: "Existències al dia i entrega preparada", en: "Stock updated and delivery prepared" });
      checkMinimum(product);
      await pause(480);
      await fly("stock", "invoice", 2);
      if (!alive()) return;
      setLit("invoice");
      reach(3);
      task(1);
      tell({ es: `Factura de ${customer} emitida`, ca: `Factura de ${customer} emesa`, en: `Invoice for ${customer} issued` });
      await pause(900);
      if (!alive()) return;
      reach(4);
      await pause(300);
      await fly("invoice", "income", 3);
      if (!alive()) return;
      setLit("income");
      setSold((list) => list.map((n, i) => (i === product ? n + 1 : n)));
      task(1);
      void fly("income", "hub", 4).then(() => {
        const core = orbitRef.current?.querySelector(`.${s.nucleus}`);
        if (alive() && !reducedMotion()) core?.animate([{ transform: "scale(1)" }, { transform: "scale(1.09)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
      });
      tell({ es: `Cobro de ${price} € apuntado`, ca: `Cobrament de ${price} € apuntat`, en: `Payment of €${price} recorded` });
      l.flying -= 1;
      await wait(700);
      if (alive() && live.current.flying === 0) setLit(null);
    },
    [checkMinimum, fly, shopIndex, tell],
  );

  async function startRush() {
    const l = live.current;
    if (l.rush) return;
    const run = l.run;
    l.touched = true;
    l.rush = true;
    setRush(true);
    setHint(null);
    const all: Promise<void>[] = [];
    for (let i = 0; i < RUSH && live.current.run === run; i++) {
      all.push(placeOrder());
      await wait(260);
    }
    await Promise.all(all);
    if (live.current.run !== run) return;
    l.rush = false;
    setRush(false);
  }

  function changeMinimum(product: number, value: number) {
    const l = live.current;
    l.touched = true;
    l.minimum[product] = Math.min(Math.max(value, 1), SLOTS - 1);
    setMinimum([...l.minimum]);
    checkMinimum(product);
  }

  function resetData() {
    const l = live.current;
    l.run += 1;
    l.flying = 0;
    l.stock = [...START_STOCK];
    l.minimum = [...START_MIN];
    l.restocking = [false, false, false];
    l.rush = false;
    flightRef.current?.replaceChildren();
    setOrders([]);
    setStock(START_STOCK);
    setMinimum(START_MIN);
    setRestocking([false, false, false]);
    setSold([0, 0, 0]);
    setDone({ orders: 0, tasks: 0 });
    setNews(null);
    setLit(null);
    setRush(false);
    setDetail(null);
  }

  function chooseShop(index: number) {
    live.current.touched = true;
    if (index === shopIndex) return;
    resetData();
    setShopIndex(index);
  }

  /* ---------- Demostración automática, solo mientras nadie toca nada ---------- */
  const autoStep = useEffectEvent(() => {
    const l = live.current;
    if (l.touched || !l.visible || document.hidden) return;
    if (phase === "chaos") setPhase("sorting");
    else if (phase === "system") void placeOrder();
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const l = live.current;
    const io = new IntersectionObserver(([entry]) => {
      l.visible = entry.isIntersecting;
    }, { threshold: 0.35 });
    io.observe(stage);
    return () => {
      l.run += 1;
      l.flying = 0;
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion()) return;
    if (phase === "chaos") {
      const id = window.setInterval(autoStep, 14000);
      return () => window.clearInterval(id);
    }
    if (phase === "system") {
      const timers = [1300, 7800, 14300].map((ms) => window.setTimeout(autoStep, ms));
      return () => timers.forEach((id) => window.clearTimeout(id));
    }
  }, [phase]);

  const income = sold.reduce((sum, n, i) => sum + n * shop.products[i].price, 0);
  const total = shop.base + income;
  const invoice = orders.find((order) => order.stage >= 3);
  const busy = restocking.some(Boolean);
  const order = (product?: number) => {
    live.current.touched = true;
    setHint((now) => (now === "order" ? "rush" : now));
    void placeOrder(product);
  };
  /** Área de la órbita: un disco con su dibujo que se abre al pulsarlo. */
  const station = (name: Exclude<Station, "hub">, index: number, label: string, value: string, drawing: React.ReactNode) => (
    <button
      type="button"
      data-station={name}
      data-open={name}
      data-lit={lit === name || undefined}
      className={s.station}
      style={{ "--i": index } as React.CSSProperties}
      onClick={() => {
        live.current.touched = true;
        setOpened(true);
        setDetail(name);
      }}
    >
      <span className={s.plate} aria-hidden>
        {drawing}
      </span>
      <span className={s.more} data-beat={(phase === "system" && !opened) || undefined} aria-hidden>
        <svg viewBox="0 0 16 16">
          <path d="M8 3v10M3 8h10" />
        </svg>
      </span>
      <span className={s.label}>
        <b>{label}</b>
        <span>{value}</span>
      </span>
    </button>
  );
  const last = orders[0];
  const units = stock.reduce((a, b) => a + b, 0);

  return (
    <div ref={stageRef} className={s.stage} data-phase={phase} data-live>
      <div className={s.glow} aria-hidden />

      {/* Caos */}
      {phase !== "system" && (
        <CaosVentanas
          sorting={phase === "sorting"}
          onDone={() => setPhase("system")}
          onTouch={() => {
            live.current.touched = true;
          }}
          orbitRef={orbitRef}
        />
      )}
      {phase !== "system" && (
        <div className={s.start}>
          <span className={s.cta}>
          <button
            type="button"
            className={s.sort}
            disabled={phase === "sorting"}
            onClick={() => {
              live.current.touched = true;
              setPhase("sorting");
            }}
          >
            {t("Ordenar mi empresa", "Ordenar la meua empresa", "Sort out my business")}
          </button>
          </span>
        </div>
      )}

      {/* Sistema: siempre ocupa su sitio para que la página no salte al aparecer */}
      <div className={s.system} data-covered={detail !== null || undefined}
        inert={phase !== "system" || detail !== null}>
        <div
          ref={orbitRef}
          className={s.orbit}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || reducedMotion()) return;
            const b = event.currentTarget.getBoundingClientRect();
            const x = (event.clientX - b.left) / b.width - 0.5;
            const y = (event.clientY - b.top) / b.height - 0.5;
            event.currentTarget.style.transform = `perspective(1100px) rotateX(${y * -7}deg) rotateY(${x * 9}deg)`;
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.transform = "";
          }}
        >
          <span className={s.ring} aria-hidden />
          <span className={`${s.ring} ${s.halo}`} aria-hidden />

          <div className={s.nucleus}>
            <p key={total} className={s.total}>
              {eur(total)}
            </p>
            <p>{t("cobrados hoy", "cobrats hui", "taken today")}</p>
          </div>

          {station(
            "sales",
            0,
            t("Ventas", "Vendes", "Sales"),
            last ? `${last.customer}, ${eur(last.price)}` : t("Sin pedidos aún", "Sense comandes encara", "No orders yet"),
            <span className={s.tickets}>
              {[2, 1, 0].map((n) => {
                const order = orders[n];
                return (
                  <span key={order?.id ?? `vacio-${n}`} className={s.ticket} data-empty={!order || undefined} style={{ "--n": n } as React.CSSProperties}>
                    <b>{order?.customer}</b>
                    <span>{order && t(shop.products[order.product].name)}</span>
                  </span>
                );
              })}
            </span>,
          )}
          {station(
            "stock",
            1,
            t("Almacén", "Magatzem", "Stock"),
            busy ? t("Reponiendo", "Reposant", "Restocking") : t(`${units} unidades`, `${units} unitats`, `${units} units`),
            <span className={s.piles}>
              {stock.map((count, i) => (
                <span key={i} data-low={restocking[i] || undefined}>
                  {Array.from({ length: SLOTS }, (_, n) => (
                    <i key={n} data-full={n < count || undefined} style={{ "--i": n } as React.CSSProperties} />
                  ))}
                </span>
              ))}
            </span>,
          )}
          {station(
            "invoice",
            2,
            t("Factura", "Factura", "Invoice"),
            invoice ? `F-${String(230 + invoice.id).padStart(4, "0")}` : t("Se escribirá sola", "S'escriurà sola", "It writes itself"),
            <span className={s.printer}>
              <span className={s.slot} />
              <span className={s.feed}>
                {invoice && (
                  <span key={invoice.id} className={s.sheetOut}>
                    <i />
                    <i />
                    <b>{eur(invoice.price)}</b>
                    <span className={s.paid} data-on={invoice.stage === 4 || undefined}>
                      <svg viewBox="0 0 20 20">
                        <path d="M5 10.5l3.4 3.4L15.2 7" />
                      </svg>
                    </span>
                  </span>
                )}
              </span>
            </span>,
          )}
          {station(
            "income",
            3,
            t("Ingresos", "Ingressos", "Income"),
            income ? `+${eur(income)}` : t("Al día", "Al dia", "Up to date"),
            <span className={s.bars}>
              {BARS.map((h, i) => (
                <i key={i} style={{ transform: `scaleY(${h / 100})` }} />
              ))}
              <i className={s.today} style={{ transform: `scaleY(${Math.min(0.3 + (income / shop.base) * 0.5, 1)})` }} />
            </span>,
          )}
          <div ref={flightRef} className={s.flight} aria-hidden />
        </div>

        <p className={s.tip}>
          {t("Pulsa un círculo para ver más información", "Prem un cercle per a veure més informació", "Tap a circle to see more information")}
        </p>

        <div className={s.hub}>
          <div className={s.actions}>
            <BotonDemo hint={phase === "system" && hint === "order"} onClick={() => order()}>
              {t("Haz un pedido", "Fes una comanda", "Place an order")}
            </BotonDemo>
            <BotonDemo tone="light" hint={phase === "system" && hint === "rush"} aria-disabled={rush} data-on={rush || undefined} onClick={() => void startRush()}>
              <Icon name="bolt" className={s.bolt} />
              {t("Hora punta", "Hora punta", "Rush hour")}
            </BotonDemo>
          </div>
          <div className={s.shops} role="group" aria-label={t("Tipo de negocio", "Tipus de negoci", "Type of business")}>
            {shops.map((item, i) => (
              <button key={item.id} type="button" aria-pressed={i === shopIndex} className={s.shop} onClick={() => chooseShop(i)}>
                <Icon name={item.icon} className={s.icon} />
                {t(item.label)}
              </button>
            ))}
          </div>
          <div className={s.products}>
            {shop.products.map((product, i) => (
              <button key={product.name.es} type="button" className={s.product} onClick={() => order(i)}>
                <span>{t(product.name)}</span>
                <span className={s.num}>{eur(product.price)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={s.result}>
          <div>
          <p aria-live={rush ? "off" : "polite"}>
            {done.orders > 0
              ? t(
                  `${done.orders} ${done.orders === 1 ? "pedido" : "pedidos"}, ${done.tasks} ${done.tasks === 1 ? "tarea hecha" : "tareas hechas"} y 0 datos copiados a mano`,
                  `${done.orders} ${done.orders === 1 ? "comanda" : "comandes"}, ${done.tasks} ${done.tasks === 1 ? "tasca feta" : "tasques fetes"} i 0 dades copiades a mà`,
                  `${done.orders} ${done.orders === 1 ? "order" : "orders"}, ${done.tasks} ${done.tasks === 1 ? "task" : "tasks"} done and 0 details copied by hand`,
                )
              : t("Demostración con datos de ejemplo", "Demostració amb dades d'exemple", "Demo with sample data")}
          </p>
          <p key={news?.id} className={s.news}>
            {news ? t(news.text) : t("Pulsa «Haz un pedido» y mira cómo recorre la empresa", "Prem «Fes una comanda» i mira com recorre l'empresa", "Press “Place an order” and watch it move through the business")}
          </p>
          </div>
          <button
            type="button"
            className={s.again}
            onClick={() => {
              live.current.touched = true;
              resetData();
              setPhase("chaos");
            }}
          >
            {t("Volver al caos", "Tornar al caos", "Back to chaos")}
          </button>
        </div>
      </div>

      {detail && phase === "system" && (
        <Detalle
          view={detail}
          onView={setDetail}
          onClose={() => {
            setDetail(null);
            // Devuelve el foco a la tarjeta de la que salió la ficha.
            requestAnimationFrame(() => stageRef.current?.querySelector<HTMLElement>(`[data-open="${detail}"]`)?.focus({ preventScroll: true }));
          }}
          onOrder={() => order()}
          products={shop.products}
          vat={shop.vat}
          orders={orders}
          stock={stock}
          minimum={minimum}
          restocking={restocking}
          onMinimum={changeMinimum}
          sold={sold}
          base={shop.base}
          eur={eur}
        />
      )}

      <span ref={tokenRef} hidden aria-hidden>
        {["sales", "inventory", "accounting", "chart", "euro"].map((name) => (
          <span key={name} className={s.token}>
            {name === "euro" ? "€" : <Icon name={name} className={s.tokenIcon} />}
          </span>
        ))}
      </span>
    </div>
  );
}
