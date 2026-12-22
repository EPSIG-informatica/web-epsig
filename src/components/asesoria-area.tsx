import type { Metadata } from "next";
import { DetailRows, RelatedSection } from "@/components/detail-sections";
import Faq from "@/components/faq";
import PageHero from "@/components/page-hero";
import CtaBand from "@/components/sections/cta-band";
import { asesoriaContent } from "@/lib/asesoria-content";
import { asesoriaAreas } from "@/lib/site";
import { getT, pageMetadata } from "@/lib/i18n-server";

type AreaWithPage = Extract<(typeof asesoriaAreas)[number], { slug: string }>;
type AreaSlug = AreaWithPage["slug"];

function getArea(slug: AreaSlug) {
  return asesoriaAreas.find((area): area is AreaWithPage => "slug" in area && area.slug === slug)!;
}

export async function asesoriaAreaMetadata(slug: AreaSlug): Promise<Metadata> {
  const t = await getT();
  const area = getArea(slug);
  return pageMetadata(`/${slug}`, {
    title: `${t(area.pageTitle)} ${t("en Valencia y Gata de Gorgos", "a València i Gata de Gorgos", "in Valencia and Alicante")}`,
    description: t(area.description),
  });
}

export default async function AsesoriaArea({ slug }: { slug: AreaSlug }) {
  const t = await getT();
  const area = getArea(slug);
  const content = asesoriaContent[slug];
  return (
    <>
      <PageHero
        path={`/${slug}`}
        service={t(area.pageTitle)}
        eyebrow={t("Consultoría Empresarial", "Consultoria Empresarial", "Business Consulting")}
        title={t(content.h1)}
        lead={t(area.body)}
      />
      <DetailRows
        eyebrow={t("Servicios", "Serveis", "Services")}
        title={t(content.servicesTitle)}
        items={content.services}
      />
      <DetailRows
        eyebrow={t("Proceso", "Procés", "Process")}
        title={t(content.processTitle)}
        body={t(
          "La primera conversación es gratuita. Sirve para entender dónde estás y qué necesitas.",
          "La primera conversa és gratuïta. Servix per a entendre on estàs i què necessites.",
          "The first conversation is free. It helps us understand where you are and what you need.",
        )}
        items={content.process}
        tint
      />
      <RelatedSection
        eyebrow={t("Relacionado", "Relacionat", "Related")}
        title={t("Lo que suele ir de la mano", "El que sol anar de la mà", "What usually goes with it")}
        items={content.related}
      />
      <Faq title={t("Preguntas habituales", "Preguntes habituals", "Common questions")} items={content.faqs} />
      <CtaBand
        title={t("¿Hablamos de tu caso?", "Parlem del teu cas?", "Shall we talk about your case?")}
        body={t(
          "Una primera conversación gratuita para entender dónde estás y qué necesitas.",
          "Una primera conversa gratuïta per a entendre on estàs i què necessites.",
          "A free initial conversation to understand where you are and what you need.",
        )}
        ctaLabel={t("Solicitar diagnóstico", "Sol·licitar diagnòstic", "Request an assessment")}
      />
    </>
  );
}
