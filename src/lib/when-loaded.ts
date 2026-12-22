/**
 * Ejecuta `fn` cuando la página ha terminado de cargar, para que un vídeo no compita con ella por
 * la conexión. Devuelve la función que lo cancela.
 */
export function whenLoaded(fn: () => void) {
  if (document.readyState === "complete") {
    fn();
    return () => {};
  }
  window.addEventListener("load", fn, { once: true });
  return () => window.removeEventListener("load", fn);
}

/** El visitante ha pedido menos movimiento o ahorro de datos: los vídeos no arrancan solos. */
export function prefersNoAutoplay() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(connection?.saveData);
}
