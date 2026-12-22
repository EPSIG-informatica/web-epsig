import Image from "next/image";
import QRCode from "qrcode";
import logoWhite from "@/assets/logo-epsig-white.png";
import { REVIEW_SHORT_URL } from "@/lib/reviews";
import RegisterServiceWorker from "./register-sw";

// Pantalla de la app «Opina sobre EPSIG»: un QR grande que lleva a /opina (→ reseña en Google).
// Pensada para enseñarla en el móvil o dejarla abierta en una tablet: ocupa la pantalla justa, sin scroll.

// Corrección de errores alta: el logo del centro tapa parte del código y aun así se lee.
const qr = QRCode.create(REVIEW_SHORT_URL, { errorCorrectionLevel: "H" });
const size = qr.modules.size;
const dark = (row: number, col: number) => qr.modules.get(row, col) === 1;

// Los tres cuadros de las esquinas se dibujan aparte, redondeados.
const finders = [
  [0, 0],
  [0, size - 7],
  [size - 7, 0],
] as const;
const inFinder = (row: number, col: number) => finders.some(([r, c]) => row >= r && row < r + 7 && col >= c && col < c + 7);

// Hueco del centro para el logo (un cuadrado de ~22 % del lado, en módulos enteros).
const hole = Math.ceil(size * 0.22) | 1;
const holeStart = (size - hole) / 2;
const inHole = (row: number, col: number) =>
  row >= holeStart - 0.5 && row < holeStart + hole - 0.5 && col >= holeStart - 0.5 && col < holeStart + hole - 0.5;

const modules: [number, number][] = [];
for (let row = 0; row < size; row++) {
  for (let col = 0; col < size; col++) {
    if (dark(row, col) && !inFinder(row, col) && !inHole(row, col)) modules.push([row, col]);
  }
}

function QrSvg() {
  const quiet = 2;
  const box = size + quiet * 2;
  return (
    <svg viewBox={`${-quiet} ${-quiet} ${box} ${box}`} className="block h-full w-full" role="img" aria-label="Código QR para opinar sobre EPSIG en Google">
      <defs>
        <linearGradient id="qr-finder" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3478b6" />
          <stop offset="1" stopColor="#215a8f" />
        </linearGradient>
      </defs>
      <g fill="#0b1220">
        {modules.map(([row, col]) => (
          <rect key={`${row}-${col}`} x={col + 0.08} y={row + 0.08} width={0.84} height={0.84} rx={0.3} />
        ))}
      </g>
      {finders.map(([r, c]) => (
        <g key={`${r}-${c}`}>
          <path
            fillRule="evenodd"
            fill="url(#qr-finder)"
            d={`M${c + 2},${r} h3 a2,2 0 0 1 2,2 v3 a2,2 0 0 1 -2,2 h-3 a2,2 0 0 1 -2,-2 v-3 a2,2 0 0 1 2,-2 z
                M${c + 2},${r + 1} a1,1 0 0 0 -1,1 v3 a1,1 0 0 0 1,1 h3 a1,1 0 0 0 1,-1 v-3 a1,1 0 0 0 -1,-1 z`}
          />
          <rect x={c + 2} y={r + 2} width={3} height={3} rx={0.9} fill="#0b1220" />
        </g>
      ))}
    </svg>
  );
}

function Star() {
  return (
    <svg viewBox="0 0 24 24" className="h-[min(6.2vw,3.6dvh)] w-[min(6.2vw,3.6dvh)] landscape:lg:h-6 landscape:lg:w-6" aria-hidden>
      <path
        fill="currentColor"
        d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
      />
    </svg>
  );
}

export default function QrPage() {
  const displayUrl = REVIEW_SHORT_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const holePct = `${(hole / (size + 4)) * 100}%`;

  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 pt-[max(min(2rem,3dvh),env(safe-area-inset-top))] pb-[max(min(2rem,3dvh),env(safe-area-inset-bottom))]">
      <div className="stars pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <div
        className="pointer-events-none absolute bottom-[-45vh] left-1/2 -z-10 h-[80vh] w-[160vw] max-w-[1600px] -translate-x-1/2 rounded-[50%] opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(181,220,251,.55) 0%, rgba(90,169,230,.45) 22%, rgba(61,143,224,.28) 42%, transparent 70%)",
          filter: "blur(8px)",
        }}
        aria-hidden
      />

      <div className="flex w-full max-w-5xl flex-col items-center gap-[min(8vw,3dvh)] landscape:lg:flex-row landscape:lg:justify-between landscape:lg:gap-16">
        <div className="flex flex-col items-center text-center landscape:lg:items-start landscape:lg:text-left">
          <Image src={logoWhite} alt="EPSIG Consultores" priority sizes="160px" className="h-[min(9.5vw,5dvh)] w-auto landscape:lg:h-11" />
          <h1 className="mt-[min(7vw,3dvh)] max-w-[16ch] text-[length:min(9.2vw,5dvh)] leading-[1.05] text-white landscape:lg:text-[56px]">
            ¿Qué tal te hemos atendido?
          </h1>
          <p className="mt-[min(4vw,2.2dvh)] max-w-[34ch] text-[length:min(4.4vw,2.3dvh)] leading-relaxed text-mist-soft landscape:lg:text-[18px]">
            Escanea el código con la cámara y cuéntalo en Google. Te llevará un minuto y nos ayuda mucho.
          </p>
          <div className="mt-[min(5.5vw,2.5dvh)] flex gap-[min(1.6vw,1dvh)] text-[#f5c451] landscape:lg:gap-1.5" aria-label="Cinco estrellas">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} />
            ))}
          </div>
        </div>

        <a
          href={REVIEW_SHORT_URL}
          className="group relative block shrink-0 rounded-[32px] outline-none focus-visible:ring-4 focus-visible:ring-accent/60"
          aria-label="Abrir la página para dejar una reseña en Google"
        >
          <div
            className="pointer-events-none absolute -inset-5 rounded-[44px] opacity-80 blur-2xl"
            style={{ background: "linear-gradient(140deg, rgba(90,169,230,.55), rgba(42,107,165,.15) 50%, rgba(181,220,251,.45))" }}
            aria-hidden
          />
          <div className="relative rounded-[min(8vw,32px)] bg-white p-[min(4.5vw,2.2dvh)] shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)] landscape:lg:rounded-[32px] landscape:lg:p-5">
            <div className="relative h-[min(80vw,38dvh)] w-[min(80vw,38dvh)] landscape:lg:h-[min(60dvh,460px)] landscape:lg:w-[min(60dvh,460px)]">
              <QrSvg />
              <div
                className="absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[22%] bg-white p-[1.2%]"
                style={{ width: holePct, height: holePct }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- icono pequeño fijo, sin optimizar */}
                <img src="/qr/icono-192.png" alt="" className="h-full w-full rounded-[22%]" />
              </div>
            </div>
            <p className="mt-[min(3vw,1.6dvh)] text-center font-mono text-[length:min(3.6vw,2.1dvh)] tracking-tight text-ink-soft landscape:lg:text-[14px]">{displayUrl}</p>
          </div>
        </a>
      </div>

      <RegisterServiceWorker />
    </main>
  );
}
