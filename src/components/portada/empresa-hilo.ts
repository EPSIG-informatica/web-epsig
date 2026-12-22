import { createEscena, type Aviso, type Orden } from "./empresa-escena";

/** La maqueta 3D en su propio hilo: construirla y dibujarla no frena la página. */
const hilo = self as unknown as { onmessage: ((event: MessageEvent<Orden>) => void) | null; postMessage: (aviso: Aviso) => void };
let escena: ReturnType<typeof createEscena> | null = null;

hilo.onmessage = ({ data }) => {
  if (data.type !== "start") {
    escena?.(data);
    return;
  }
  try {
    escena = createEscena(data, (aviso) => hilo.postMessage(aviso));
    hilo.postMessage({ type: "ready" });
  } catch {
    hilo.postMessage({ type: "fail" });
  }
};
