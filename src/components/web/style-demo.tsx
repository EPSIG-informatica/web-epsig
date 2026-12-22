"use client";

import { useState } from "react";
import { useT } from "@/components/lang-provider";
import type { Localized } from "@/lib/i18n";
import styles from "./style-demo.module.css";

type Demo = {
  id: "restaurante" | "clinica" | "taller";
  tab: Localized;
  title: Localized;
  lead: Localized;
  question: Localized;
  /** Cada opción y la frase que aparece al elegirla. */
  options: { label: Localized; answer: Localized }[];
};

const demos: Demo[] = [
  {
    id: "restaurante",
    tab: { es: "Un restaurante", ca: "Un restaurant", en: "A restaurant" },
    title: { es: "Arroz a leña, como siempre", ca: "Arròs a llenya, com sempre", en: "Rice over firewood, as always" },
    lead: {
      es: "Colores cálidos, letra con carácter y la reserva a la vista.",
      ca: "Colors càlids, lletra amb caràcter i la reserva a la vista.",
      en: "Warm colours, type with character and booking in plain sight.",
    },
    question: { es: "¿Cuántos sois?", ca: "Quants sou?", en: "How many of you?" },
    options: [
      { label: { es: "2", ca: "2", en: "2" }, answer: { es: "Mesa para dos, junto a la ventana.", ca: "Taula per a dos, al costat de la finestra.", en: "A table for two, by the window." } },
      { label: { es: "4", ca: "4", en: "4" }, answer: { es: "Mesa para cuatro, en la terraza.", ca: "Taula per a quatre, en la terrassa.", en: "A table for four, on the terrace." } },
      { label: { es: "6", ca: "6", en: "6" }, answer: { es: "Mesa para seis, cerca del fuego.", ca: "Taula per a sis, prop del foc.", en: "A table for six, near the fire." } },
      { label: { es: "8", ca: "8", en: "8" }, answer: { es: "Mesa para ocho, en el salón.", ca: "Taula per a huit, en el saló.", en: "A table for eight, in the dining room." } },
    ],
  },
  {
    id: "clinica",
    tab: { es: "Una clínica", ca: "Una clínica", en: "A clinic" },
    title: { es: "Cuidarte empieza por escucharte", ca: "Cuidar-te comença per escoltar-te", en: "Caring for you starts with listening" },
    lead: {
      es: "Espacios limpios, un ritmo tranquilo y la cita en dos toques.",
      ca: "Espais nets, un ritme tranquil i la cita en dos tocs.",
      en: "Clean spaces, a calm pace and an appointment in two taps.",
    },
    question: { es: "¿Qué día te va bien?", ca: "Quin dia et va bé?", en: "Which day suits you?" },
    options: [
      { label: { es: "Lunes", ca: "Dilluns", en: "Monday" }, answer: { es: "Lunes a las 10:30, te esperamos.", ca: "Dilluns a les 10.30, t'esperem.", en: "Monday at 10:30, see you then." } },
      { label: { es: "Martes", ca: "Dimarts", en: "Tuesday" }, answer: { es: "Martes a las 12:00, te esperamos.", ca: "Dimarts a les 12.00, t'esperem.", en: "Tuesday at 12:00, see you then." } },
      { label: { es: "Jueves", ca: "Dijous", en: "Thursday" }, answer: { es: "Jueves a las 17:15, te esperamos.", ca: "Dijous a les 17.15, t'esperem.", en: "Thursday at 17:15, see you then." } },
    ],
  },
  {
    id: "taller",
    tab: { es: "Un taller", ca: "Un taller", en: "A garage" },
    title: { es: "Tu coche, listo cuanto antes", ca: "El teu cotxe, llest com més prompte", en: "Your car, ready sooner" },
    lead: {
      es: "Contraste, mensajes directos y el presupuesto sin rodeos.",
      ca: "Contrast, missatges directes i el pressupost sense voltes.",
      en: "Contrast, direct messages and a quote with no fuss.",
    },
    question: { es: "¿Qué necesitas?", ca: "Què necessites?", en: "What do you need?" },
    options: [
      { label: { es: "Frenos", ca: "Frens", en: "Brakes" }, answer: { es: "Revisamos discos, pastillas y líquido.", ca: "Revisem discos, pastilles i líquid.", en: "We check discs, pads and fluid." } },
      { label: { es: "Aceite", ca: "Oli", en: "Oil" }, answer: { es: "Cambio de aceite y filtros.", ca: "Canvi d'oli i filtres.", en: "Oil and filter change." } },
      { label: { es: "Ruedas", ca: "Rodes", en: "Tyres" }, answer: { es: "Cambio, equilibrado y paralelo.", ca: "Canvi, equilibrat i paral·lel.", en: "Fitting, balancing and alignment." } },
    ],
  },
];

/** La misma web con tres personalidades: al elegir un negocio cambian el diseño y lo que se puede hacer. */
export default function StyleDemo() {
  const t = useT();
  const [active, setActive] = useState(0);
  const [choice, setChoice] = useState(0);
  const demo = demos[active];

  return (
    <div>
      <div
        role="group"
        aria-label={t("Elige un negocio", "Tria un negoci", "Choose a business")}
        className="mb-6 flex flex-wrap gap-2"
      >
        {demos.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={index === active}
            onClick={() => {
              setActive(index);
              setChoice(0);
            }}
            className={`min-h-11 cursor-pointer rounded-full border px-5 text-[15px] font-semibold transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.97] ${
              index === active
                ? "border-ink bg-ink text-white"
                : "border-line bg-white text-ink hover:border-ink"
            }`}
          >
            {t(item.tab)}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-[0_30px_70px_-34px_rgba(11,18,32,.5)]">
        <div className="flex h-10 items-center gap-1.5 bg-[#e6ebf3] px-4" aria-hidden>
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="h-2.5 w-2.5 rounded-full bg-[#b9c4d6]" />
          ))}
          <span className="ml-3 h-5 max-w-64 flex-1 rounded-md bg-white" />
        </div>
        <div key={demo.id} className={`${styles.site} ${styles[demo.id]}`}>
          <div className={styles.copy}>
            <h3 className={styles.title}>{t(demo.title)}</h3>
            <p className={styles.lead}>{t(demo.lead)}</p>
            <div role="group" aria-labelledby="style-demo-question">
              <p id="style-demo-question" className={styles.question}>
                {t(demo.question)}
              </p>
              <div className={styles.options}>
                {demo.options.map((option, index) => (
                  <button key={option.label.es} type="button" aria-pressed={index === choice} onClick={() => setChoice(index)}>
                    {t(option.label)}
                  </button>
                ))}
              </div>
            </div>
            <p className={styles.answer} aria-live="polite">
              {t(demo.options[choice].answer)}
            </p>
          </div>
          <DemoArt id={demo.id} />
        </div>
      </div>
      <p className="mt-4 text-[13.5px] text-ink-soft">
        {t(
          "Ejemplos inventados para esta demostración. Pruébalos: los botones funcionan.",
          "Exemples inventats per a esta demostració. Prova'ls: els botons funcionen.",
          "Made-up examples for this demonstration. Try them: the buttons work.",
        )}
      </p>
    </div>
  );
}

const gearTeeth = (count: number) => Array.from({ length: count }, (_, i) => (360 / count) * i);

/** Dibujo geométrico animado de cada ejemplo (decorativo). */
function DemoArt({ id }: { id: Demo["id"] }) {
  if (id === "restaurante") {
    return (
      <svg viewBox="0 0 320 320" className={styles.art} fill="none" aria-hidden>
        {/* Paella: asas, borde de hierro, arroz, tiras de pimiento y judía verde */}
        <path d="M44 172 h-22 v36 h22 M276 172 h22 v36 h-22" stroke="#c2452a" strokeWidth="10" strokeLinejoin="round" />
        <circle cx="160" cy="190" r="120" fill="#0f0705" />
        <circle cx="160" cy="190" r="106" fill="#eeb05a" />
        {[0, 60, 120, 180, 240, 300].map((angle, i) => (
          <g key={angle} transform={`rotate(${angle} 160 190)`}>
            <rect x="153" y="102" width="14" height="50" rx="7" fill={i % 2 ? "#5d7a3a" : "#c2452a"} />
            <circle cx="186" cy="148" r="4" fill="#fff1cf" />
            <circle cx="172" cy="170" r="4" fill="#c97b2c" />
          </g>
        ))}
        <path d="M160 176 a14 14 0 1 1 -0.1 0" fill="#ffe08a" />
        {[120, 160, 200].map((x, i) => (
          <path
            key={x}
            d={`M${x} 62 q-10 -14 0 -28 t0 -28`}
            stroke="#fbeedd"
            strokeOpacity="0.75"
            strokeWidth="4"
            strokeLinecap="round"
            className={styles.steam}
            style={{ animationDelay: `${i * -1.1}s` }}
          />
        ))}
      </svg>
    );
  }
  if (id === "clinica") {
    return (
      <svg viewBox="0 0 320 320" className={styles.art} fill="none" aria-hidden>
        {[150, 116, 82].map((r, i) => (
          <circle
            key={r}
            cx="160"
            cy="160"
            r={r}
            fill={["#cfe9de", "#a6d8c6", "#4fa68e"][i]}
            className={styles.breath}
            style={{ animationDelay: `${i * -0.6}s` }}
          />
        ))}
        <path d="M160 124 V196 M124 160 H196" stroke="#fff" strokeWidth="20" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 320" className={styles.art} aria-hidden>
      <Gear cx={130} cy={196} r={89} teeth={12} className={styles.gear} />
      <Gear cx={243} cy={83} r={57} teeth={8} className={`${styles.gear} ${styles.gearBack}`} />
    </svg>
  );
}

function Gear({ cx, cy, r, teeth, className }: { cx: number; cy: number; r: number; teeth: number; className: string }) {
  return (
    <g className={className}>
      {gearTeeth(teeth).map((angle) => (
        <rect key={angle} x={cx - 11} y={cy - r - 14} width="22" height="24" fill="#161616" transform={`rotate(${angle} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="#161616" />
      <circle cx={cx} cy={cy} r={r * 0.42} fill="#f7c51e" />
    </g>
  );
}
