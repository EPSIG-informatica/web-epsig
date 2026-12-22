/**
 * Página propia donde se reserva la reunión de diagnóstico gratuito. Los huecos y la reserva
 * se gestionan en la agenda de Odoo a través de /api/reunion (ver `src/lib/odoo-booking.ts`).
 * Va en su propio módulo para que la navegación (componente de cliente) no arrastre `site.ts`.
 */
export const BOOKING_PATH = "/reunion";
