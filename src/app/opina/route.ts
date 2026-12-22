import { GOOGLE_REVIEW_URL } from "@/lib/reviews";

// /opina → ventana de reseña de Google de EPSIG. Redirección temporal (302) a propósito: así el
// destino se puede cambiar sin que los navegadores ni los QR impresos se queden con el antiguo.
export function GET() {
  return new Response(null, {
    status: 302,
    headers: {
      Location: GOOGLE_REVIEW_URL,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
