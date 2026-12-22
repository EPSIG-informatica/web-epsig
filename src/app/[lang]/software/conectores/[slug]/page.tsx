import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailRows, RelatedSection, type DetailLink } from "@/components/detail-sections";
import Faq from "@/components/faq";
import PageHero from "@/components/page-hero";
import CtaBand from "@/components/sections/cta-band";
import { connectorContent } from "@/lib/connector-content";
import { getT, pageMetadata } from "@/lib/i18n-server";
import { connectors } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return connectors.map((connector) => ({ slug: connector.id }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/software/conectores/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const connector = connectors.find((item) => item.id === slug);
  if (!connector) return {};
  const t = await getT();
  const content = connectorContent[connector.id];
  return pageMetadata(`/software/conectores/${connector.id}`, { title: t(content.metaTitle), description: t(content.metaDescription) });
}

export default async function ConnectorPage({ params }: PageProps<"/[lang]/software/conectores/[slug]">) {
  const { slug } = await params;
  const connector = connectors.find((item) => item.id === slug);
  if (!connector) notFound();
  const t = await getT();
  const content = connectorContent[connector.id];

  const related: DetailLink[] = [
    {
      href: "/software/conectores",
      label: { es: "Todos los conectores", ca: "Tots els connectors", en: "All connectors" },
      body: { es: "Cómo se encadenan, de la entrada vendida a la factura electrónica.", ca: "Com s'encadenen, de l'entrada venuda a la factura electrònica.", en: "How they link up, from ticket sold to e-invoice." },
    },
    ...connectors
      .filter((item) => item.id !== connector.id)
      .map((item) => ({ href: `/software/conectores/${item.id}`, label: item.title, body: item.tagline })),
    {
      href: "/fiscal-contable",
      label: { es: "Asesoría fiscal y contable", ca: "Assessoria fiscal i comptable", en: "Tax and accounting advisory" },
      body: { es: "Si prefieres que también llevemos la contabilidad.", ca: "Si preferixes que també portem la comptabilitat.", en: "If you'd rather we kept the books as well." },
    },
  ];

  return (
    <>
      <PageHero
        path={`/software/conectores/${connector.id}`}
        service={t(connector.title)}
        eyebrow={t("Conectores", "Connectors", "Connectors")}
        title={t(content.h1)}
        lead={t(connector.body)}
      />
      <DetailRows eyebrow={t("Cómo funciona", "Com funciona", "How it works")} title={t(content.detailsTitle)} items={content.details} />
      <RelatedSection
        eyebrow={t("Relacionado", "Relacionat", "Related")}
        title={t("Conecta el resto del recorrido", "Connecta la resta del recorregut", "Connect the rest of the journey")}
        items={related}
        tint
      />
      <Faq title={t("Dudas sobre este conector", "Dubtes sobre este connector", "Questions about this connector")} items={content.faqs} />
      <CtaBand
        title={t(`¿Conectamos tu ${connector.from} con ${connector.to}?`, `Connectem el teu ${connector.from} amb ${connector.to}?`, `Shall we connect your ${connector.from} to ${connector.to}?`)}
        body={t(
          "Cuéntanos cómo trabajas hoy y te decimos qué se puede automatizar.",
          "Conta'ns com treballes hui i et diem què es pot automatitzar.",
          "Tell us how you work today and we'll tell you what can be automated.",
        )}
        ctaLabel={t("Hablar con nosotros", "Parlar amb nosaltres", "Talk to us")}
      />
    </>
  );
}
