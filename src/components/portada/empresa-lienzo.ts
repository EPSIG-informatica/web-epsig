import type { Aviso, Orden, Salida } from "./empresa-escena";

/**
 * Une la maqueta 3D con la página: crea el lienzo, le pasa el tamaño y los gestos, y coloca las
 * etiquetas. La escena se dibuja en otro hilo; si el navegador no puede, en el de la página.
 */
export type Mando = {
  /** Marca un edificio sin mover la cámara (visita guiada). */
  select: (index: number) => void;
  /** Acerca la cámara a un edificio y lo abre; `null` vuelve a la vista general. */
  focus: (index: number | null) => void;
  /** Representa una escena de «Seguir un pedido». `focus` la termina. */
  story: (scene: number) => void;
  dispose: () => void;
};

type Opciones = {
  /** Etiquetas HTML que siguen a cada edificio. */
  labels: (HTMLElement | null)[];
  onPick: (index: number | null) => void;
  onStory: (scene: number, beats: number, progress: number) => void;
  onFail: () => void;
  still: boolean;
};

/** Cara del cubo con la palabra «Odoo»: se dibuja aquí porque el otro hilo no tiene la fuente. */
function drawFace(container: HTMLElement) {
  const face = document.createElement("canvas");
  face.width = face.height = 256;
  const ctx = face.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#1b4a7a";
    ctx.font = `700 92px ${getComputedStyle(container).getPropertyValue("--font-space-grotesk") || "sans-serif"}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Odoo", 128, 132);
  }
  return createImageBitmap(face, { imageOrientation: "flipY" });
}

export function montarEscena(container: HTMLElement, { labels, onPick, onStory, onFail, still }: Opciones): Mando {
  let canvas = document.createElement("canvas");
  let target: ((orden: Orden) => void) | null = null;
  let stop = () => {};
  let ready = false;
  let gone = false;
  const pending: Orden[] = [];
  const send = (orden: Orden) => {
    if (target) target(orden);
    else pending.push(orden);
  };

  const painted: string[] = [];
  const receive = (aviso: Aviso) => {
    if (gone) return;
    if (aviso.type === "frame") {
      labels.forEach((el, i) => {
        if (!el) return;
        const [x, y, shown] = aviso.labels[i];
        const key = `${x} ${y} ${shown}`;
        if (painted[i] === key) return;
        painted[i] = key;
        el.style.transform = `translate(-50%, -100%) translate3d(${x}px, ${y}px, 0)`;
        el.style.opacity = String(shown);
        el.style.visibility = shown < 0.02 ? "hidden" : "visible";
      });
      if (aviso.story) onStory(...aviso.story);
    } else if (aviso.type === "pick") onPick(aviso.index);
    else if (aviso.type === "cursor") canvas.style.cursor = aviso.pointer ? "pointer" : "grab";
    else if (aviso.type === "ready") ready = true;
    else onFail();
  };

  const size = () => ({ width: container.clientWidth || 1, height: container.clientHeight || 1 });
  const place = () => {
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y";
    container.appendChild(canvas);
    for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel", "pointerleave"] as const) canvas.addEventListener(type, pointer);
  };
  const pointer = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    if (event.type === "pointerdown") canvas.setPointerCapture(event.pointerId);
    // Sin botón pulsado, solo el ratón señala edificios.
    else if (event.type === "pointermove" && !event.buttons && event.pointerType !== "mouse") return;
    const b = canvas.getBoundingClientRect();
    send({
      type: "pointer",
      kind: event.type.slice(7) as "down" | "move" | "up" | "cancel" | "leave",
      x: event.clientX - b.left,
      y: event.clientY - b.top,
    });
  };

  const connect = (next: (orden: Orden) => void) => {
    target = next;
    pending.splice(0).forEach(next);
  };
  const options = async (surface: Salida) => ({
    type: "start" as const,
    canvas: surface,
    ...size(),
    ratio: window.devicePixelRatio,
    light: navigator.hardwareConcurrency <= 4 || window.matchMedia("(pointer: coarse)").matches,
    face: await drawFace(container),
    still,
  });
  const startHere = async () => {
    const [{ createEscena }, start] = await Promise.all([import("./empresa-escena"), options(canvas)]);
    if (gone) return;
    const escena = createEscena(start, receive);
    stop = () => escena({ type: "dispose" });
    connect(escena);
  };
  const startApart = async () => {
    const worker = new Worker(new URL("./empresa-hilo.ts", import.meta.url), { type: "module" });
    stop = () => worker.terminate();
    worker.onmessage = (event: MessageEvent<Aviso>) => receive(event.data);
    worker.onerror = () => {
      // El hilo no ha podido ni arrancar: se dibuja en la página, en un lienzo nuevo.
      worker.terminate();
      if (ready || gone) return onFail();
      canvas.remove();
      canvas = document.createElement("canvas");
      target = null;
      place();
      startHere().catch(onFail);
    };
    const surface = canvas.transferControlToOffscreen();
    const start = await options(surface);
    if (gone) return;
    worker.postMessage(start, [surface, start.face]);
    connect((orden) => worker.postMessage(orden));
  };

  place();
  const apart = typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && "transferControlToOffscreen" in canvas;
  (apart ? startApart() : startHere()).catch(() => {
    if (!gone) onFail();
  });

  const io = new IntersectionObserver(([entry]) => send({ type: "visible", on: entry.isIntersecting }));
  io.observe(container);
  let known = size();
  const ro = new ResizeObserver(() => {
    const next = size();
    if (next.width === known.width && next.height === known.height) return;
    known = next;
    send({ type: "resize", ...next });
  });
  ro.observe(container);

  return {
    select: (index) => send({ type: "select", index }),
    focus: (index) => send({ type: "focus", index }),
    story: (scene) => send({ type: "story", scene }),
    dispose() {
      gone = true;
      io.disconnect();
      ro.disconnect();
      stop();
      canvas.remove();
    },
  };
}
