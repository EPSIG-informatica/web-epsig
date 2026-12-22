import type { StaticImageData } from "next/image";
import medisandDesktop from "@/assets/webs/medisand-escritorio.webp";
import medisandMobile from "@/assets/webs/medisand-movil.webp";
import type { Localized } from "@/lib/i18n";

/**
 * Webs hechas por EPSIG que se enseñan en /servicios/diseno-web. Para añadir otra, guarda en
 * public/webs/ un vídeo mudo de la web en cuatro archivos (ver `videoSources`) y su primera imagen
 * (.webp, 1920×1200), y copia una entrada. Esos archivos se guardan un mes en el navegador del
 * visitante: si cambias un vídeo, cámbiale también el nombre.
 */
export type WebProject = {
  name: string;
  url: string;
  sector: Localized;
  body: Localized;
  points: Localized[];
  /** Ruta y nombre del vídeo, sin tamaño ni extensión. */
  video: string;
  poster: string;
  /** Captura de escritorio (1440×900) para el bloque de /servicios: solo la necesita el primero. */
  desktop?: StaticImageData;
  /** Captura del móvil (600×1298, .webp en src/assets/webs/). */
  mobile?: StaticImageData;
  /** Es esta misma web: se enlaza a la portada. */
  own?: boolean;
};

/**
 * AV1 pesa mucho menos con la misma nitidez; H.264 es para los navegadores que no lo admiten.
 * En el móvil basta con 1280 px.
 */
export function videoSources(video: string) {
  return [
    { width: 1280, media: "(max-width: 767px)" },
    { width: 1920, media: undefined },
  ].flatMap(({ width, media }) => [
    { src: `${video}-${width}-av1.mp4`, type: 'video/mp4; codecs="av01.0.09M.08"', media },
    { src: `${video}-${width}.mp4`, type: "video/mp4", media },
  ]);
}

export const webProjects: WebProject[] = [
  {
    name: "Medisand",
    url: "https://medisand.com",
    sector: { es: "Material médico y sanitario", ca: "Material mèdic i sanitari", en: "Medical and healthcare supplies" },
    body: {
      es: "Medisand distribuye material médico a clínicas y hospitales. Su web lo cuenta nada más entrar: un monitor de constantes vitales se mueve en la portada, junto a lo que hacen y a quién sirven.",
      ca: "Medisand distribuïx material mèdic a clíniques i hospitals. La seua web ho conta només entrar: un monitor de constants vitals es mou en la portada, al costat del que fan i a qui servixen.",
      en: "Medisand supplies medical equipment to clinics and hospitals. Its website says so straight away: a vital signs monitor moves on the home page, next to what they do and who they serve.",
    },
    points: [
      { es: "Animación propia, pensada para su sector", ca: "Animació pròpia, pensada per al seu sector", en: "Its own animation, designed around its sector" },
      { es: "En castellano, valenciano e inglés", ca: "En castellà, valencià i anglés", en: "In Spanish, Valencian and English" },
      { es: "Enlazada con su tienda online", ca: "Enllaçada amb la seua botiga en línia", en: "Linked to its online shop" },
    ],
    video: "/webs/medisand",
    poster: "/webs/medisand.webp",
    desktop: medisandDesktop,
    mobile: medisandMobile,
  },
  {
    name: "EPSIG",
    url: "https://epsigconsultores.com",
    sector: { es: "La web en la que estás", ca: "La web en què estàs", en: "The website you're on" },
    body: {
      es: "Explicar qué es un ERP cuesta. Por eso nuestra portada se toca: pones orden en un escritorio lleno de ventanas, haces un pedido y ves cómo llega a cada departamento.",
      ca: "Explicar què és un ERP costa. Per això la nostra portada es toca: poses orde en un escriptori ple de finestres, fas una comanda i veus com arriba a cada departament.",
      en: "Explaining what an ERP is isn't easy. So our home page is hands-on: you tidy a desktop full of windows, place an order and watch it reach every department.",
    },
    points: [
      { es: "Una demostración que se puede tocar", ca: "Una demostració que es pot tocar", en: "A demonstration you can play with" },
      { es: "Una empresa en 3D para recorrer", ca: "Una empresa en 3D per a recórrer", en: "A 3D company to explore" },
      { es: "En castellano, valenciano e inglés", ca: "En castellà, valencià i anglés", en: "In Spanish, Valencian and English" },
    ],
    video: "/webs/epsig",
    poster: "/webs/epsig.webp",
    own: true,
  },
];
