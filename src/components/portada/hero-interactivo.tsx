import HeroBackdrop from "@/components/hero-backdrop";
import HeroCopy from "./hero-copy";
import PedidoVivo from "./pedido-vivo";

/** Cabecera de la portada: texto a la izquierda y «Ordenar mi empresa» a la derecha. */
export default function HeroInteractivo() {
  return (
    // El alto mínimo en móvil evita que el fondo salte si la página se pinta a medio descargar.
    <header className="hero-home relative min-h-[1240px] overflow-hidden bg-surface-dark pb-12 text-white lg:flex lg:min-h-svh lg:items-center lg:pb-10">
      <HeroBackdrop beam={false} />
      <div className="relative mx-auto grid w-full max-w-[1360px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] lg:gap-8 lg:px-10">
        <div className="px-2 lg:px-0">
          <HeroCopy />
        </div>
        <PedidoVivo />
      </div>
    </header>
  );
}
