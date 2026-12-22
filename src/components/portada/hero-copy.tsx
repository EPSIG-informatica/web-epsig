import Link from "@/components/link";
import SplitText from "@/components/split-text";
import { getT } from "@/lib/i18n-server";
import { BOOKING_URL } from "@/lib/booking";

/** Titular, texto y botones de la cabecera. */
export default async function HeroCopy() {
  const t = await getT();
  return (
    <div className="text-center lg:text-left">
      <SplitText
        as="h1"
        trigger="load"
        delay={80}
        className="mx-auto max-w-[17ch] text-[40px] leading-[1.02] tracking-[-0.035em] text-white sm:text-[60px] lg:mx-0 lg:text-[clamp(42px,4.3vw,68px)]"
        text={t(
          ["El sistema que ayuda a tu empresa a", { text: "funcionar mejor.", className: "text-shine" }],
          ["El sistema que ajuda la teua empresa a", { text: "funcionar millor.", className: "text-shine" }],
          ["The system that helps your business", { text: "run better.", className: "text-shine" }],
        )}
      />
      <p
        className="hero-in mx-auto mt-6 max-w-[50ch] text-[16px] leading-relaxed text-mist-soft sm:text-[18px] lg:mx-0 lg:text-[17px]"
        style={{ "--d": "500ms" } as React.CSSProperties}
      >
        {t(
          "Implantamos Odoo ERP y acompañamos a pymes de la Marina Alta, Valencia y la Safor a gestionar, digitalizar y proteger su negocio — en un solo sitio, no en tres proveedores distintos.",
          "Implantem Odoo ERP i acompanyem pimes de la Marina Alta, València i la Safor a gestionar, digitalitzar i protegir el seu negoci — en un sol lloc, no en tres proveïdors diferents.",
          "We implement Odoo ERP and help SMEs across the Marina Alta, Valencia and La Safor manage, digitalise and protect their business — all in one place, not spread across three different providers.",
        )}
      </p>
      <div
        className="hero-in mt-8 flex flex-col items-center justify-center gap-3 *:shrink-0 sm:flex-row lg:flex-wrap lg:justify-start"
        style={{ "--d": "650ms" } as React.CSSProperties}
      >
        <a href={BOOKING_URL} target="_blank" rel="noopener" data-magnetic className="btn btn-primary">
          {t("Solicita un diagnóstico gratuito", "Sol·licita un diagnòstic gratuït", "Request a free assessment")}
          <span className="btn-arrow" aria-hidden>
            →
          </span>
        </a>
        <Link href="/servicios/odoo" data-magnetic className="btn btn-ghost">
          {t("Cómo implantamos Odoo", "Com implantem Odoo", "How we implement Odoo")}
        </Link>
      </div>
    </div>
  );
}
