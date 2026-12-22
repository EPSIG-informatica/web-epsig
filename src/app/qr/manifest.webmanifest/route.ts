// Manifiesto de la app «Opina sobre EPSIG» (/qr): se instala sola, sin el resto de la web.
export const dynamic = "force-static";

export function GET() {
  const manifest = {
    name: "Opina sobre EPSIG",
    short_name: "Opina EPSIG",
    description: "QR para que los clientes dejen su reseña de EPSIG Consultores en Google.",
    id: "/qr/",
    start_url: "/qr/",
    scope: "/qr/",
    display: "standalone",
    orientation: "any",
    background_color: "#050a15",
    theme_color: "#050a15",
    lang: "es",
    icons: [
      { src: "/qr/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/qr/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/qr/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" },
  });
}
