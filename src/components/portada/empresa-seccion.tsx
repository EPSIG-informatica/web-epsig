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
