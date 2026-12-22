/**
 * Reseñas en Google. El QR de /qr apunta a /opina (corto y nuestro), y /opina redirige aquí:
 * si algún día cambia el enlace de Google, se cambia solo esta línea y los QR impresos siguen valiendo.
 *
 * Abre la búsqueda de Google con la ventana «Escribir una reseña» de la ficha «EPSIG CONSULTORES SLU»
 * (oficina de Gata de Gorgos, la del cid 3687205675597459311 de `site.ts`). El enlace oficial de
 * Google Business Profile (Pedir reseñas → https://g.page/r/…/review) también sirve aquí.
 */
export const GOOGLE_REVIEW_URL =
  "https://www.google.com/search?q=EPSIG+CONSULTORES+SLU#lrd=0x129e0462d5690d89:0x332b9606bbca6f6f,3";

/** Dirección que lleva el QR (con la barra final, para ahorrar una redirección). */
export const REVIEW_SHORT_URL = "https://epsigconsultores.com/opina/";
