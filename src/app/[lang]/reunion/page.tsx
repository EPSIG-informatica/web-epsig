import type { Metadata } from "next";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/reveal";
import BookingWidget from "@/components/booking-widget";
import { site, telHref } from "@/lib/site";
import { getT, pageMetadata } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata("/reunion", {
    title: t("Reserva tu diagnóstico gratuito", "Reserva el teu diagnòstic gratuït", "Book your free assessment"),
    description: t(
      "Elige día y hora para una reunión de diagnóstico gratuita por videollamada con EPSIG Consultores.",
      "Tria dia i hora per a una reunió de diagnòstic gratuïta per videotrucada amb EPSIG Consultores.",
      "Pick a day and time for a free assessment meeting by video call with EPSIG Consultores.",
    ),
  });
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

function VideoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="6.5" width="12.5" height="11" rx="2.5" />
      <path d="M15.5 10.5l5-3v9l-5-3" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5c1.2-3.4 3.9-5 7-5s5.8 1.6 7 5" />
    </svg>
  );
}

export default async function ReunionPage() {
  const t = await getT();
  const details = [
    { icon: <ClockIcon />, title: t("1 hora", "1 hora", "1 hour"), text: t("Sin coste ni compromiso.", "Sense cost ni compromís.", "Free, no obligation.") },
    {
      icon: <VideoIcon />,
      title: t("Videollamada", "Videotrucada", "Video call"),
      text: t("Recibirás la invitación por correo al reservar.", "Rebràs la invitació per correu en reservar.", "You will get the invitation by email when you book."),
    },
    {
      icon: <PersonIcon />,
      title: "Nando Sendra",
      text: t("Revisamos juntos qué necesita tu empresa primero.", "Revisem junts què necessita primer la teua empresa.", "Together we look at what your business needs first."),
    },
  ];

  return (
    <>
      <PageHero
        path="/reunion"
        eyebrow={t("Diagnóstico gratuito", "Diagnòstic gratuït", "Free assessment")}
        title={t("Elige cuándo hablamos", "Tria quan parlem", "Choose when we talk")}
        lead={t(
          "Reserva una reunión por videollamada para ver, sin compromiso, por dónde empezar en tu empresa.",
          "Reserva una reunió per videotrucada per a veure, sense compromís, per on començar en la teua empresa.",
          "Book a video call to see, with no obligation, where your business should start.",
        )}
      />

      <section className="section-tint relative overflow-clip py-16 sm:py-24">
        <div
          className="pointer-events-none absolute -top-48 right-[-10%] h-[560px] w-[560px] max-w-full rounded-full"
          style={{ background: "radial-gradient(circle, rgba(90,169,230,.18), transparent 68%)" }}
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[18rem_1fr] lg:gap-14">
          <Reveal className="order-2 lg:order-1">
            <ul className="flex flex-col gap-6">
              {details.map((item) => (
                <li key={item.title} className="flex items-start gap-4">
                  <span className="icon-tile shrink-0" aria-hidden>
                    {item.icon}
                  </span>
                  <div>
                    <p className="text-[15.5px] font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[14px] leading-relaxed text-ink-soft">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8 border-t border-line pt-6 text-[14px] leading-relaxed text-ink-soft">
              {t("¿Prefieres llamarnos? ", "Prefereixes telefonar-nos? ", "Rather call us? ")}
              <a href={telHref(site.phoneContacts[0].number)} className="font-semibold whitespace-nowrap text-primary hover:text-accent-strong">
                {site.phoneContacts[0].number}
              </a>
            </p>
          </Reveal>

          <Reveal direction="scale" delay={0.1} className="relative order-1 lg:order-2">
            <div
              className="pointer-events-none absolute -inset-4 rounded-[36px] opacity-70 blur-2xl"
              style={{ background: "linear-gradient(140deg, rgba(90,169,230,.35), rgba(42,107,165,.08) 50%, rgba(181,220,251,.3))" }}
              aria-hidden
            />
            <div className="card-light relative overflow-hidden p-5 shadow-[0_40px_80px_-40px_rgba(11,18,32,.45)] sm:p-9">
              <span className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-ice" aria-hidden />
              <BookingWidget />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
