import CircuitBoard from "@/components/circuit-board";
import Link from "@/components/link";
import SectionHeading from "@/components/section-heading";
import { getT } from "@/lib/i18n-server";
import Empresa3D from "./empresa-3d";

/** Segundo apartado de la portada: la empresa en 3D. */
export default async function EmpresaSeccion() {
  const t = await getT();
  return (
    <section id="odoo" className="relative overflow-hidden bg-surface-dark py-20 text-white lg:py-0">
      <div className="mx-auto grid items-center gap-10 lg:h-[860px] lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] lg:gap-0">
        <div className="relative z-10 px-6 max-lg:text-center lg:pr-0 lg:pl-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]">
          <SectionHeading
            dark
            large
            align="left"
            className="max-lg:mx-auto max-lg:text-center max-lg:[&_p]:mx-auto"
            eyebrow={t("Odoo ERP", "Odoo ERP", "Odoo ERP")}
            title={t("Tu empresa entera, conectada por dentro", "La teua empresa sencera, connectada per dins", "Your whole company, connected on the inside")}
            body={t(
              "Entra en cada área y mira qué hace Odoo en ella. O sigue un pedido desde que se vende hasta que se cobra.",
              "Entra en cada àrea i mira què hi fa Odoo. O segueix una comanda des que es ven fins que es cobra.",
              "Step into each area and see what Odoo does there. Or follow an order from sale to payment.",
            )}
          />
          {/* Fuera del mapa para que no pise nunca los edificios ni sus etiquetas. */}
          <p className="map-hint mt-6 flex items-center gap-2 text-[15px] font-semibold text-balance text-white max-lg:justify-center sm:text-[16px]">
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 11.5V5a1.75 1.75 0 0 1 3.5 0v5.5m0-.5a1.6 1.6 0 0 1 3.2 0v1m0-.3a1.6 1.6 0 0 1 3.2 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.6-2.2L4 15.1a1.7 1.7 0 0 1 2.5-2.3L9 15" />
            </svg>
            {t("Mapa interactivo: pulsa un edificio o gíralo", "Mapa interactiu: polsa un edifici o gira'l", "Interactive map: tap a building or spin it")}
          </p>
          <Link href="/servicios/odoo" data-magnetic className="btn btn-ghost mt-8">
            {t("Cómo implantamos Odoo", "Com implantem Odoo", "How we implement Odoo")}
          </Link>
        </div>
        <div className="px-3 lg:h-full lg:px-0 lg:py-10">
          <Empresa3D fallback={<CircuitBoard />} />
        </div>
      </div>
    </section>
  );
}
