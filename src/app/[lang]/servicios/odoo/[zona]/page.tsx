import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailRows, RelatedSection, type DetailLink } from "@/components/detail-sections";
import Faq from "@/components/faq";
import PageHero from "@/components/page-hero";
import CtaBand from "@/components/sections/cta-band";
import { getT, pageMetadata } from "@/lib/i18n-server";
import { odooZones } from "@/lib/odoo-zones";

export const dynamicParams = false;

export function generateStaticParams() {
  return odooZones.map((zone) => ({ zona: zone.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/servicios/odoo/[zona]">): Promise<Metadata> {
  const { zona } = await params;
  const zone = odooZones.find((item) => item.slug === zona);
  if (!zone) return {};
  const t = await getT();
  return pageMetadata(`/servicios/odoo/${zone.slug}`, { title: t(zone.metaTitle), description: t(zone.metaDescription) });
}

export default async function OdooZonePage({ params }: PageProps<"/[lang]/servicios/odoo/[zona]">) {
  const { zona } = await params;
  const zone = odooZones.find((item) => item.slug === zona);
  if (!zone) notFound();
  const t = await getT();

  const related: DetailLink[] = [
    {
      href: "/servicios/odoo",
      label: { es: "Todo sobre la implantación de Odoo", ca: "Tot sobre la implantació d'Odoo", en: "All about implementing Odoo" },
      body: { es: "El proceso paso a paso, los módulos y las dudas sobre precio y plazos.", ca: "El procés pas a pas, els mòduls i els dubtes sobre preu i terminis.", en: "The step-by-step process, the modules, and questions about price and timing." },
    },
    ...odooZones
      .filter((item) => item.slug !== zone.slug)
      .map((item) => ({ href: `/servicios/odoo/${item.slug}`, label: item.linkLabel, body: item.linkBody })),
    {
      href: "/fiscal-contable",
      label: { es: "Asesoría fiscal y contable", ca: "Assessoria fiscal i comptable", en: "Tax and accounting advisory" },
      body: { es: "La contabilidad de tu Odoo, llevada por la misma casa.", ca: "La comptabilitat del teu Odoo, portada per la mateixa casa.", en: "The accounts in your Odoo, kept by the same firm." },
    },
  ];

  return (
    <>
      <PageHero path={`/servicios/odoo/${zone.slug}`} service={t(zone.metaTitle)} eyebrow="Odoo ERP" title={t(zone.h1)} lead={t(zone.lead)} />
      <DetailRows eyebrow={t("Qué resuelve", "Què resol", "What it solves")} title={t(zone.needsTitle)} body={t(zone.needsBody)} items={zone.needs} />
      <DetailRows eyebrow={t("Cómo trabajamos", "Com treballem", "How we work")} title={t(zone.workTitle)} items={zone.work} tint />
      <RelatedSection
        eyebrow={t("Sigue leyendo", "Continua llegint", "Read on")}
        title={t("Más sobre Odoo y EPSIG", "Més sobre Odoo i EPSIG", "More about Odoo and EPSIG")}
        items={related}
      />
      <Faq title={t("Lo que nos preguntan", "El que ens pregunten", "What people ask us")} items={zone.faqs} />
      <CtaBand
        title={t("¿Vemos si Odoo encaja en tu empresa?", "Veiem si Odoo encaixa en la teua empresa?", "Shall we see if Odoo suits your business?")}
        body={t(
          "Un diagnóstico gratuito de 30 minutos. Si no te hace falta, te lo decimos.",
          "Un diagnòstic gratuït de 30 minuts. Si no et fa falta, t'ho diem.",
          "A free 30-minute assessment. If you don't need it, we'll say so.",
        )}
        ctaLabel={t("Habla con un consultor Odoo", "Parla amb un consultor d'Odoo", "Talk to an Odoo consultant")}
      />
    </>
  );
}
