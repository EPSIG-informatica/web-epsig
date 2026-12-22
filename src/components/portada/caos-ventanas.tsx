"use client";

import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { useT } from "@/components/lang-provider";
import type { Localized } from "@/lib/i18n";
import s from "./caos-ventanas.module.css";

/**
 * Caos de «Pedido vivo»: el ordenador de una empresa sin sistema. Se abren ventanas solas y,
 * al cerrar una, salen dos. Se pueden arrastrar. Al ordenar, el centro se las traga todas.
 */

type Kind = "sheet" | "mail" | "alert" | "chat" | "bill" | "copy" | "hung";
type Content = { kind: Kind; title: Localized; lines: Localized[]; action?: Localized };

const contents: Content[] = [
  { kind: "sheet", title: { es: "clientes_v3_FINAL(2).xlsx", ca: "clients_v3_FINAL(2).xlsx", en: "customers_v3_FINAL(2).xlsx" }, lines: [{ es: "Marta", ca: "Marta", en: "Marta" }, { es: "¿Teléfono?", ca: "Telèfon?", en: "Phone?" }, { es: "Marta G.", ca: "Marta G.", en: "Marta G." }, { es: "Repetida", ca: "Repetida", en: "Duplicate" }] },
  { kind: "mail", title: { es: "Correo (23 sin leer)", ca: "Correu (23 sense llegir)", en: "Inbox (23 unread)" }, lines: [{ es: "RE: RE: RE: pedido", ca: "RE: RE: RE: comanda", en: "RE: RE: RE: order" }, { es: "¿Has visto mi correo?", ca: "Has vist el meu correu?", en: "Did you see my email?" }, { es: "Te lo reenvío otra vez", ca: "T'ho reenvie una altra vegada", en: "Forwarding it once more" }] },
  { kind: "chat", title: { es: "Almacén", ca: "Magatzem", en: "Warehouse" }, lines: [{ es: "¿Cuántas quedan?", ca: "Quantes en queden?", en: "How many are left?" }, { es: "Creo que 3. O 9.", ca: "Crec que 3. O 9.", en: "3, I think. Or 9." }] },
  { kind: "alert", title: { es: "Aviso", ca: "Avís", en: "Warning" }, lines: [{ es: "Otra persona tiene este archivo abierto.", ca: "Una altra persona té este arxiu obert.", en: "Someone else has this file open." }], action: { es: "Aceptar", ca: "Acceptar", en: "OK" } },
  { kind: "sheet", title: { es: "stock_BUENO_ESTE.xlsx", ca: "estoc_BO_ESTE.xlsx", en: "stock_USE_THIS_ONE.xlsx" }, lines: [{ es: "Zapatillas", ca: "Sabatilles", en: "Trainers" }, { es: "#¡REF!", ca: "#REF!", en: "#REF!" }, { es: "Mochila", ca: "Motxilla", en: "Backpack" }, { es: "¿12?", ca: "12?", en: "12?" }] },
  { kind: "bill", title: { es: "Factura 0231", ca: "Factura 0231", en: "Invoice 0231" }, lines: [{ es: "Total 65 €", ca: "Total 65 €", en: "Total €65" }, { es: "¿Está cobrada?", ca: "Està cobrada?", en: "Has it been paid?" }] },
  { kind: "copy", title: { es: "Copiando datos a mano", ca: "Copiant dades a mà", en: "Copying data by hand" }, lines: [{ es: "Pedido 14 de 240", ca: "Comanda 14 de 240", en: "Order 14 of 240" }], action: { es: "Cancelar", ca: "Cancel·lar", en: "Cancel" } },
  { kind: "alert", title: { es: "Guardar", ca: "Guardar", en: "Save" }, lines: [{ es: "Ya existe «copia de copia». ¿Guardar otra?", ca: "Ja existeix «còpia de còpia». Guardar-ne una altra?", en: "“Copy of copy” already exists. Save another?" }], action: { es: "Sí, otra más", ca: "Sí, una altra", en: "Yes, one more" } },
  { kind: "hung", title: { es: "Programa viejo (no responde)", ca: "Programa vell (no respon)", en: "Old program (not responding)" }, lines: [{ es: "Espera un momento", ca: "Espera un moment", en: "Hold on" }] },
  { kind: "bill", title: { es: "Factura 0231 (1)", ca: "Factura 0231 (1)", en: "Invoice 0231 (1)" }, lines: [{ es: "Total 56 €", ca: "Total 56 €", en: "Total €56" }, { es: "¿No eran 65?", ca: "No eren 65?", en: "Wasn't it 65?" }] },
  { kind: "alert", title: { es: "Recordatorio", ca: "Recordatori", en: "Reminder" }, lines: [{ es: "IVA: ¡antes del 20!", ca: "IVA: abans del 20!", en: "VAT is due on the 20th!" }], action: { es: "Más tarde", ca: "Més tard", en: "Later" } },
  { kind: "chat", title: { es: "Cliente", ca: "Client", en: "Customer" }, lines: [{ es: "¿Y mi pedido?", ca: "I la meua comanda?", en: "Where's my order?" }, { es: "Te digo algo en un rato", ca: "Et dic alguna cosa ara després", en: "I'll get back to you" }] },
];

// Dónde se abre cada una, en % del hueco libre: 0 pegada a la izquierda (o arriba), 100 al otro lado.
const PLACES: [number, number][] = [
  [4, 6], [96, 12], [2, 62], [92, 66], [40, 94], [50, 2], [100, 40], [12, 88], [66, 80], [24, 34],
];
const FIRST = 4;

type Open = { id: number; content: number; x: number; y: number };
const makeOpen = (id: number, x?: number, y?: number): Open => {
  const place = PLACES[id % PLACES.length];
  return { id, content: id % contents.length, x: x ?? place[0], y: y ?? place[1] };
};
const inside = (n: number) => Math.min(Math.max(n, 0), 100);

type Props = {
  sorting: boolean;
  onDone: () => void;
  onTouch: () => void;
  orbitRef: RefObject<HTMLDivElement | null>;
};

export default function CaosVentanas({ sorting, onDone, onTouch, orbitRef }: Props) {
  const t = useT();
  const [windows, setWindows] = useState(() => Array.from({ length: FIRST }, (_, id) => makeOpen(id)));
  const layerRef = useRef<HTMLDivElement>(null);
  const data = useRef({ next: FIRST, top: FIRST, drag: null as null | { id: number; el: HTMLElement; x: number; y: number; dx: number; dy: number; box: DOMRect; area: DOMRect } });
  const done = useEffectEvent(onDone);

  const isSmall = () => (layerRef.current?.offsetWidth ?? 0) < 480;

  // Si se ve la zona. Se vigila aparte: medirla cada vez obligaría a recalcular la página.
  const shown = useRef(false);
  useEffect(() => {
    if (!layerRef.current) return;
    const io = new IntersectionObserver(([entry]) => {
      shown.current = entry.isIntersecting;
    });
    io.observe(layerRef.current);
    return () => io.disconnect();
  }, []);

  /* Se van abriendo solas hasta llenar la pantalla. */
  const openOne = useEffectEvent(() => {
    if (!shown.current || sorting || document.hidden || windows.length >= 10 || (windows.length >= 7 && isSmall())) return;
    const id = data.current.next++;
    setWindows((list) => [...list, makeOpen(id)]);
  });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(openOne, 850);
    return () => window.clearInterval(timer);
  }, []);

  /* El centro se las traga. */
  useEffect(() => {
    const layer = layerRef.current;
    const orbit = orbitRef.current;
    if (!sorting || !layer || !orbit) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => done());
      return () => cancelAnimationFrame(frame);
    }
    const area = layer.getBoundingClientRect();
    const items = [...layer.querySelectorAll<HTMLElement>("[data-window]")].sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex));
    const flights = items.map((el, i) => {
      const box = el.getBoundingClientRect();
      const x = area.left + area.width / 2 - box.left - box.width / 2;
      const y = area.top + orbit.offsetHeight / 2 - box.top - box.height / 2;
      const now = getComputedStyle(el).transform;
      const from = now === "none" ? "" : now;
      const side = i % 2 ? 1 : -1;
      return el.animate(
        [
          { transform: `translate(0px, 0px) ${from} rotate(0deg) scale(1)`, opacity: 1 },
          { transform: `translate(${x * 0.45 - y * 0.22 * side}px, ${y * 0.45 + x * 0.22 * side}px) ${from} rotate(${side * 14}deg) scale(0.62)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${x}px, ${y}px) ${from} rotate(${side * 40}deg) scale(0.04)`, opacity: 0.4 },
        ],
        { duration: 720, delay: i * 45, easing: "cubic-bezier(0.55, 0, 0.75, 0.4)", fill: "forwards" },
      );
    });
    let alive = true;
    void Promise.all(flights.map((flight) => flight.finished)).then(
      () => alive && done(),
      () => {},
    );
    return () => {
      alive = false;
      flights.forEach((flight) => flight.cancel());
    };
  }, [sorting, orbitRef]);

  /** Cierra una y abre dos cerca. Con la pantalla llena abre solo una, para no acabar con cientos. */
  function close(target: Open) {
    if (sorting) return;
    onTouch();
    const d = data.current;
    const full = windows.length >= (isSmall() ? 10 : 16);
    const born = [makeOpen(d.next++, inside(target.x + (target.x > 50 ? -26 : 22)), inside(target.y + (target.y > 50 ? -14 : 12)))];
    if (!full) born.push(makeOpen(d.next++, inside(target.x + (target.x > 50 ? 8 : -8)), inside(target.y + (target.y > 50 ? 12 : -10))));
    setWindows((list) => [...list.filter((item) => item.id !== target.id), ...born]);
    d.top += 2;
  }

  function grab(event: React.PointerEvent<HTMLElement>, id: number) {
    if (sorting || !event.isPrimary || (event.target as Element).closest("[data-close]")) return;
    const el = event.currentTarget;
    const d = data.current;
    onTouch();
    el.style.zIndex = String(++d.top + 1000);
    const [dx, dy] = (el.dataset.at ?? "0 0").split(" ").map(Number);
    d.drag = { id, el, x: event.clientX, y: event.clientY, dx, dy, box: el.getBoundingClientRect(), area: layerRef.current!.getBoundingClientRect() };
    el.setPointerCapture(event.pointerId);
    el.dataset.held = "";
  }
  function move(event: React.PointerEvent<HTMLElement>) {
    const g = data.current.drag;
    if (!g || !event.isPrimary) return;
    // Siempre queda dentro de la zona: así no tapa el titular.
    const mx = Math.min(Math.max(event.clientX - g.x, g.area.left - g.box.left), g.area.right - g.box.right);
    const my = Math.min(Math.max(event.clientY - g.y, g.area.top - g.box.top), g.area.bottom - g.box.bottom);
    const at = [Math.round(g.dx + mx), Math.round(g.dy + my)];
    g.el.dataset.at = at.join(" ");
    g.el.style.transform = `translate(${at[0]}px, ${at[1]}px)`;
  }
  function drop() {
    const g = data.current.drag;
    if (g) delete g.el.dataset.held;
    data.current.drag = null;
  }

  return (
    <div className={s.layer} data-sorting={sorting || undefined} aria-hidden>
      <div ref={layerRef} className={s.desk}>
        {windows.map((item) => {
          const content = contents[item.content];
          return (
            <div
              key={item.id}
              data-window
              className={`${s.window} ${s[content.kind]}`}
              style={{ left: `${item.x}%`, top: `${item.y}%`, translate: `${-item.x}% ${-item.y}%`, zIndex: item.id, "--i": item.id < FIRST ? item.id : 0 } as React.CSSProperties}
              onPointerDown={(event) => grab(event, item.id)}
              onPointerMove={move}
              onPointerUp={drop}
              onPointerCancel={drop}
            >
              <div className={s.bar}>
                <span>{t(content.title)}</span>
                <span data-close className={s.close} onClick={() => close(item)}>
                  <svg viewBox="0 0 12 12">
                    <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
                  </svg>
                </span>
              </div>
              <div className={s.body}>
                <Body content={content} text={t} />
                {content.action && (
                  <span data-close className={s.action} onClick={() => close(item)}>
                    {t(content.action)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className={s.taskbar}>
        <span className={s.tiles}>
          {windows.map((item) => (
            <i key={item.id} />
          ))}
        </span>
        <span key={windows.length} className={s.count}>
          {t(`${windows.length} ventanas abiertas`, `${windows.length} finestres obertes`, `${windows.length} windows open`)}
        </span>
      </div>
    </div>
  );
}

function Body({ content, text }: { content: Content; text: (value: Localized) => string }) {
  const lines = content.lines.map((line) => text(line));
  if (content.kind === "sheet") {
    return (
      <span className={s.cells}>
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i}>{[0, 1, 6, 7].includes(i) ? lines[[0, 1, 6, 7].indexOf(i)] : i % 3 === 2 ? "" : <i />}</span>
        ))}
      </span>
    );
  }
  if (content.kind === "copy") {
    return (
      <>
        <p>{lines[0]}</p>
        <span className={s.progress} />
      </>
    );
  }
  return lines.map((line) => <p key={line}>{line}</p>);
}
