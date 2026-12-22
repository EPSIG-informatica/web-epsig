import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogDetail from "@/components/catalog-detail";
import Link from "@/components/link";
import ProgramStatus from "@/components/program-status";
import { kitDigitalCategories, programStatus, site } from "@/lib/site";
import { getT, pageMetadata } from "@/lib/i18n-server";

export function generateStaticParams() {
  return kitDigitalCategories.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/kit-digital/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = kitDigitalCategories.find((cat) => cat.slug === slug);
  if (!category) return {};
  const t = await getT();
  return pageMetadata(`/kit-digital/${slug}`, {
    title: `Kit Digital: ${t(category.title)}`,
    description: t(
      `${category.summary.es} ${category.priceFrom.es}. Solución Kit Digital de ${site.name}.`,
      `${category.summary.ca} ${category.priceFrom.ca}. Solució Kit Digital d'${site.name}.`,
      `${category.summary.en} ${category.priceFrom.en}. Kit Digital solution by ${site.name}.`,
    ),
  });
}

export default async function KitDigitalCategoryPage({
  params,
}: PageProps<"/[lang]/kit-digital/[slug]">) {
  const { slug } = await params;
  const category = kitDigitalCategories.find((cat) => cat.slug === slug);
  if (!category) notFound();
  const t = await getT();

  return (
    <CatalogDetail
      path={`/kit-digital/${slug}`}
      eyebrow="Kit Digital"
      title={t(category.title)}
      lead={t(category.summary)}
      body={t(category.body)}
      features={category.features.map((f) => t(f))}
      price={t(category.priceFrom)}
      backHref="/kit-digital"
      backLabel={t("Ver todas las categorías de Kit Digital", "Veure totes les categories de Kit Digital", "See all Kit Digital categories")}
      notice={
        <>
          <ProgramStatus program="Kit Digital" open={programStatus.kitDigital} compact />
          {(slug === "sitioweb" || slug === "tienda-online") && (
            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
              {t("También la hacemos sin ayudas:", "També la fem sense ajudes:", "We also build it without funding:")}{" "}
              <Link href="/servicios/diseno-web" className="font-semibold text-primary underline underline-offset-4">
                {t("ver diseño web a medida", "veure disseny web a mida", "see custom web design")}
              </Link>
            </p>
          )}
        </>
      }
      ctaTitle={t("¿Te interesa esta solución?", "T'interessa esta solució?", "Interested in this solution?")}
      ctaBody={t(
        "Te asesoramos sin compromiso y te avisamos en cuanto haya una nueva convocatoria de ayudas.",
        "T'assessorem sense compromís i t'avisem tan prompte com hi haja una nova convocatòria d'ajudes.",
        "We offer no-obligation advice and will let you know as soon as a new funding call opens.",
      )}
      ctaLabel={t("Solicitar información", "Sol·licitar informació", "Request information")}
    />
  );
}
