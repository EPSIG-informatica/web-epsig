import type { Metadata } from "next";
import HeroInteractivo from "@/components/portada/hero-interactivo";
import EmpresaSeccion from "@/components/portada/empresa-seccion";
import TrustStrip from "@/components/sections/trust-strip";
import Mission from "@/components/sections/mission";
import Pillars from "@/components/sections/pillars";
import SoftwareSpotlight from "@/components/sections/software-spotlight";
import Sectors from "@/components/sections/sectors";
import Zone from "@/components/sections/zone";
import CtaBand from "@/components/sections/cta-band";
import { site } from "@/lib/site";
import { getT, pageMetadata } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata("/", {
    title: t(
      "Partner Odoo y consultoría en Valencia y Marina Alta | EPSIG",
      "Partner Odoo i consultoria a València i Marina Alta | EPSIG",
      `Odoo Partner and Business Consultancy in Spain | ${site.name}`,
    ),
    description: t(site.description),
    absoluteTitle: true,
  });
}

export default function Home() {
  return (
    <>
      <HeroInteractivo />
      <TrustStrip />
      <EmpresaSeccion />
      <Mission />
      <Pillars />
      <SoftwareSpotlight />
      <Sectors />
      <Zone />
      <CtaBand />
    </>
  );
}
