import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "../globals.css";
import { site } from "@/lib/site";

// App aparte («Opina sobre EPSIG»): su propio layout, sin cabecera, pie, cookies ni analítica,
// para instalarla como PWA en el móvil o en una tablet del mostrador. No se indexa.

const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Opina sobre EPSIG",
  description: "Escanea el código y deja tu reseña de EPSIG Consultores en Google.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  manifest: "/qr/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Opina EPSIG", statusBarStyle: "black-translucent" },
  icons: { icon: "/qr/icono-192.png", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#050a15",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function QrLayout({ children }: { children: React.ReactNode }) {
  return (
    // Fondo en línea: la regla `body` de globals.css (fondo claro) va fuera de capas y ganaría a `bg-night`.
    <html lang="es" className={`${spaceGrotesk.variable} ${inter.variable}`} style={{ background: "#050a15" }}>
      <body style={{ background: "#050a15", color: "white" }}>{children}</body>
    </html>
  );
}
