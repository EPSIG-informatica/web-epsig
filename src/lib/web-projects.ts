import type { StaticImageData } from "next/image";
import medisandDesktop from "@/assets/webs/medisand-escritorio.webp";
import medisandMobile from "@/assets/webs/medisand-movil.webp";
import type { Localized } from "@/lib/i18n";

/**
 * Webs hechas por EPSIG que se enseñan en /servicios/diseno-web. Para añadir otra, guarda dos
 * capturas en src/assets/webs/ (escritorio 1440×900 y móvil 600×1298, en .webp) y copia una entrada.
 */
export type WebProject = {
  name: string;
  url: string;
  sector: Localized;
  body: Localized;
  points: Localized[];
  desktop: StaticImageData;
  mobile: StaticImageData;
};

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
    desktop: medisandDesktop,
    mobile: medisandMobile,
  },
];
