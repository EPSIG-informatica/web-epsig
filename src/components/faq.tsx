import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import type { Localized } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";

/** Sección de preguntas frecuentes: desplegables nativos, el texto está siempre en el HTML. */
export default async function Faq({ title, items }: { title: string; items: { q: Localized; a: Localized }[] }) {
  const t = await getT();
  return (
    <section className="section-tint py-28 sm:py-36">
      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <SectionHeading
          eyebrow={t("Preguntas frecuentes", "Preguntes freqüents", "Frequently asked questions")}
          title={title}
        />
        <div className="flex flex-col gap-3">
          {items.map((faq, index) => (
            <Reveal key={faq.q.es} delay={index * 0.08}>
              <details className="group rounded-brand border border-line bg-white shadow-[0_18px_40px_-34px_rgba(11,18,32,.35)] transition-[border-color,box-shadow] duration-300 open:border-accent/40 open:shadow-[0_24px_50px_-30px_rgba(42,107,165,.45)] hover:border-primary-light/60">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-[15.5px] font-semibold text-ink sm:p-6 sm:text-[16.5px] [&::-webkit-details-marker]:hidden">
                  {t(faq.q)}
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-surface-alt text-primary transition-[transform,background-color,color,border-color] duration-300 group-open:rotate-180 group-open:border-transparent group-open:bg-accent-strong group-open:text-white"
                    aria-hidden
                  >
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 6l4 4 4-4" />
                    </svg>
                  </span>
                </summary>
                <p className="px-5 pb-5 text-[14.5px] leading-relaxed text-ink-soft sm:px-6 sm:pb-6 sm:text-[15px]">{t(faq.a)}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
