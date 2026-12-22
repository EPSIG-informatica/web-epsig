import Image from "next/image";

/** Captura real de una aplicación propia, enmarcada. `alt` describe lo que se ve (también para Google Imágenes). */
export default function AppScreen({
  src,
  alt,
  width,
  height,
  preload = false,
  wide = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Solo para la imagen principal de la cabecera. */
  preload?: boolean;
  /** Ocupa todo el ancho del contenedor. */
  wide?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-brand border border-white/10 bg-surface-dark p-1.5 sm:p-2">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        preload={preload}
        sizes={wide ? "(min-width: 1152px) 1104px, 100vw" : "(min-width: 1152px) 640px, (min-width: 1024px) 55vw, 100vw"}
        className="block h-auto w-full rounded-[12px]"
      />
    </div>
  );
}
