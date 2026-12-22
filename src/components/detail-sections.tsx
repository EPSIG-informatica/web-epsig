import Link from "@/components/link";
import SectionHeading from "@/components/section-heading";
import type { Localized } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";

export type DetailItem = { title: Localized; body: Localized };
export type DetailLink = { href: string; label: Localized; body: Localized };

/** Sección con título y una lista de filas "concepto | explicación" separadas por líneas finas. */
export async function DetailRows({
  eyebrow,
  title,
  body,
  items,
  tint = false,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  items: readonly DetailItem[];
  tint?: boolean;
}) {
  const t = await getT();
  return (
    <section className={`${tint ? "section-tint" : "bg-surface"} py-20 sm:py-28`}>
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading eyebrow={eyebrow} title={title} body={body} align="left" />
        <ul className="border-t border-line">
          {items.map((item) => (
            <li key={item.title.es} className="grid grid-cols-1 gap-x-12 gap-y-2 border-b border-line py-7 md:grid-cols-[0.8fr_1.2fr]">
              <h3 className="text-[18px] leading-snug text-ink">{t(item.title)}</h3>
              <p className="max-w-[64ch] text-[16px] leading-relaxed text-ink-soft">{t(item.body)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Lista de enlaces a otras páginas de la web, con una frase que explica la relación. */
export async function LinkRows({ items }: { items: readonly DetailLink[] }) {
  const t = await getT();
  return (
    <ul className="self-start border-t border-line">
      {items.map((item) => (
        <li key={item.href} className="border-b border-line">
          <Link href={item.href} className="group block py-5">
            <span className="text-[17px] font-semibold text-ink underline decoration-line underline-offset-4 transition-colors group-hover:text-primary group-hover:decoration-primary">
              {t(item.label)}
            </span>
            <span className="mt-1.5 block max-w-[56ch] text-[15px] leading-relaxed text-ink-soft">{t(item.body)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Sección de dos columnas: título a la izquierda y enlaces relacionados a la derecha. */
export async function RelatedSection({
  eyebrow,
  title,
  body,
  items,
  tint = false,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  items: readonly DetailLink[];
  tint?: boolean;
}) {
  return (
    <section className={`${tint ? "section-tint" : "bg-surface"} py-20 sm:py-28`}>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-16 px-6 lg:grid-cols-[1fr_1.2fr]">
        <SectionHeading eyebrow={eyebrow} title={title} body={body} align="left" />
        <LinkRows items={items} />
      </div>
    </section>
  );
}
