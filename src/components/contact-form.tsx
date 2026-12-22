"use client";

import Link from "@/components/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { contactInterestGroups, contactInterests, site } from "@/lib/site";
import CustomSelect from "@/components/custom-select";
import { originForSubmit } from "@/lib/attribution";
import { trackEvent, trackPlausible } from "@/lib/analytics";
import { TextWithEmail } from "@/components/email";
import TurnstileWidget, { turnstileEnabled, type TurnstileStatus } from "@/components/turnstile-widget";
import { useLang, useT } from "@/components/lang-provider";

type Status = "idle" | "loading" | "success" | "error";

// Tiempo máximo que se espera, al pulsar «Enviar», a que Cloudflare termine su comprobación.
const CAPTCHA_WAIT_MS = 8_000;

export default function ContactForm() {
  const t = useT();
  const lang = useLang();
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  // Al cambiar, se reinicia el widget de Turnstile (cada token vale para un envío).
  const [captchaReset, setCaptchaReset] = useState(0);
  const captchaStatus = useRef<TurnstileStatus>("checking");
  const handleCaptchaStatus = useCallback((next: TurnstileStatus) => {
    captchaStatus.current = next;
  }, []);
  // Enlaces con la opción preseleccionada: /contacto/?interes=eset-advanced
  const preset = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("interes") ?? "",
    () => "",
  );
  const [picked, setPicked] = useState<string | null>(null);
  const interest = picked ?? (contactInterests.some((item) => item.id === preset) ? preset : "");
  const successRef = useRef<HTMLHeadingElement>(null);
  // Momento en que se carga el formulario (trampa de tiempo anti-bots).
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Al enviarse, el formulario desaparece: se lleva el foco al mensaje de confirmación.
  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    setStatus("loading");
    setErrorMsg("");

    // Si la verificación de Cloudflare aún se está calculando, se espera a que acabe y se envía solo.
    // Si pide marcar la casilla o no ha podido cargarse, se explica qué hacer.
    if (turnstileEnabled()) {
      const hasToken = () => Boolean(new FormData(form).get("cf-turnstile-response"));
      const deadline = Date.now() + CAPTCHA_WAIT_MS;
      while (!hasToken() && captchaStatus.current === "checking" && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
      if (!hasToken()) {
        setStatus("error");
        setErrorMsg(
          captchaStatus.current === "interactive"
            ? t(
                "Marca la casilla de verificación de Cloudflare, encima del botón, y vuelve a pulsar «Enviar mensaje».",
                "Marca la casella de verificació de Cloudflare, damunt del botó, i torna a prémer «Enviar el missatge».",
                "Tick the Cloudflare verification box above the button, then press “Send message” again.",
              )
            : t(
                `No se ha podido completar la verificación de seguridad (puede que un bloqueador la impida). Llámanos al ${site.phones[0]} o escríbenos a ${site.email} y te atendemos igual.`,
                `No s'ha pogut completar la verificació de seguretat (pot ser que un bloquejador la impedisca). Telefona'ns al ${site.phones[0]} o escriu-nos a ${site.email} i t'atendrem igual.`,
                `The security check could not be completed (a blocker may be preventing it). Call us on ${site.phones[0]} or email ${site.email} and we'll help you just the same.`,
              ),
        );
        return;
      }
    }

    const data = {
      ...Object.fromEntries(new FormData(form).entries()),
      elapsed: startedAt.current ? Date.now() - startedAt.current : 0,
      origin: originForSubmit(),
      lang,
    };

    try {
      const res = await fetch("/api/contacto/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error || t("No se pudo enviar el formulario.", "No s'ha pogut enviar el formulari.", "The form could not be sent."));
      }

      setStatus("success");
      // Conversión para GA4: solicitud de contacto enviada.
      const interest = new FormData(form).get("interest");
      trackEvent("generate_lead", {
        form_name: "contacto",
        interest: typeof interest === "string" && interest ? interest : undefined,
        page_path: window.location.pathname,
      });
      trackPlausible("Lead");
      form.reset();
    } catch (err) {
      setStatus("error");
      setCaptchaReset((n) => n + 1);
      setErrorMsg(err instanceof Error ? err.message : t("Ha ocurrido un error inesperado.", "Hi ha hagut un error inesperat.", "An unexpected error occurred."));
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="pop-in rounded-brand border border-accent/30 bg-gradient-to-b from-accent-pale to-white p-8 text-center shadow-[0_24px_50px_-34px_rgba(42,107,165,.6)]"
      >
        <h3 ref={successRef} tabIndex={-1} className="mb-2 text-lg font-semibold text-ink outline-none">
          {t("¡Gracias! Hemos recibido tu mensaje.", "Gràcies! Hem rebut el teu missatge.", "Thank you! We have received your message.")}
        </h3>
        <p className="text-sm text-ink-soft">
          {t(
            "Te hemos enviado un correo de confirmación y te responderemos lo antes posible.",
            "T'hem enviat un correu de confirmació i et respondrem al més prompte possible.",
            "We have sent you a confirmation email and will get back to you as soon as possible.",
          )}
        </p>
      </div>
    );
  }

  return (
    // method/action: si JavaScript no llega a cargar, el formulario se envía igualmente por POST.
    <form
      method="post"
      action="/api/contacto/"
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="lang" value={lang} />
      {/* Campo trampa: invisible para personas, los bots lo rellenan. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          {t("No rellenes este campo", "Deixa este camp en blanc", "Leave this field blank")}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label={t("Nombre", "Nom", "Name")} name="name" autoComplete="name" required />
        <Field label={t("Correo electrónico", "Correu electrònic", "Email")} name="email" type="email" autoComplete="email" required />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label={t("Teléfono", "Telèfon", "Phone")} name="phone" type="tel" autoComplete="tel" />
        <Field label={t("Empresa", "Empresa", "Company")} name="company" autoComplete="organization" />
      </div>
      <div className="flex flex-col gap-1.5 text-sm font-medium text-ink">
        <span id="interest-label">{t("¿Qué te interesa?", "Què t'interessa?", "What are you interested in?")}</span>
        <CustomSelect
          name="interest"
          labelledBy="interest-label"
          placeholder={t("Selecciona una opción", "Tria una opció", "Choose an option")}
          groups={contactInterestGroups.map((group) => ({
            id: group.id,
            label: t(group.label),
            items: group.items.map((item) => ({ id: item.id, label: t(item.label) })),
          }))}
          value={interest}
          onChange={setPicked}
        />
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
        <span>
          {t("Cuéntanos qué necesitas", "Conta'ns què necessites", "Tell us what you need")}
          <RequiredMark />
        </span>
        <textarea
          name="message"
          required
          rows={5}
          maxLength={5000}
          className="rounded-2xl border border-line bg-surface-alt/60 px-4 py-3.5 text-[15px] text-ink outline-none transition-all duration-300 placeholder:text-ink-faint hover:border-primary-light focus:border-primary focus:bg-white focus:shadow-[0_0_0_4px_rgba(90,169,230,.18)]"
        />
      </label>

      <label className="flex items-start gap-3 text-[13.5px] leading-snug text-ink-soft">
        <input
          type="checkbox"
          name="privacy"
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
        />
        <span>
          {t("He leído y acepto la ", "He llegit i accepte la ", "I have read and accept the ")}
          <Link href="/politica-de-privacidad" target="_blank" className="font-medium text-primary underline underline-offset-2 hover:no-underline">
            {t("política de privacidad", "política de privacitat", "privacy policy")}
            <span className="sr-only">{t(" (se abre en una pestaña nueva)", " (s'obri en una pestanya nova)", " (opens in a new tab)")}</span>
          </Link>
          .<RequiredMark />
        </span>
      </label>

      <TurnstileWidget lang={lang} resetKey={captchaReset} onStatus={handleCaptchaStatus} />

      {/* Siempre presente para que los lectores de pantalla anuncien el error. */}
      <p role="alert" className="text-sm font-medium text-red-700 empty:hidden">
        {status === "error" ? errorMsg : ""}
      </p>

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn btn-primary mt-2 w-full self-start disabled:opacity-60 sm:w-auto"
      >
        {status === "loading" ? t("Enviando…", "Enviant…", "Sending…") : t("Enviar mensaje", "Enviar el missatge", "Send message")}
      </button>

      <p className="mt-2 text-[12px] leading-relaxed text-ink-soft">
        <strong className="font-semibold text-ink">
          {t("Información básica sobre protección de datos.", "Informació bàsica sobre protecció de dades.", "Basic data protection information.")}
        </strong>{" "}
        <TextWithEmail
          text={t(
            `Responsable: ${site.legalName}. Finalidad: atender tu solicitud de información o diagnóstico. Legitimación: tu consentimiento. Destinatarios: no se ceden datos a terceros, salvo obligación legal. Derechos: acceso, rectificación, supresión y otros derechos, escribiendo a ${site.email}. Más información en la `,
            `Responsable: ${site.legalName}. Finalitat: atendre la teua sol·licitud d'informació o de diagnòstic. Legitimació: el teu consentiment. Destinataris: no se cedixen dades a tercers, excepte per obligació legal. Drets: accés, rectificació, supressió i altres drets, escrivint a ${site.email}. Més informació en la `,
            `Controller: ${site.legalName}. Purpose: to handle your request for information or an assessment. Legal basis: your consent. Recipients: no data is disclosed to third parties unless required by law. Rights: access, rectification, erasure and other rights, by writing to ${site.email}. More information in our `,
          )}
        />
        <Link href="/politica-de-privacidad" className="underline hover:text-primary">
          {t("política de privacidad", "política de privacitat", "privacy policy")}
        </Link>
        .
      </p>
    </form>
  );
}

function RequiredMark() {
  return (
    <span className="text-accent-strong" aria-hidden>
      {" "}
      *
    </span>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
      <span>
        {label}
        {required ? <RequiredMark /> : null}
      </span>
      <input
        type={type}
        name={name}
        required={required}
        autoComplete={autoComplete}
        className="rounded-2xl border border-line bg-surface-alt/60 px-4 py-3.5 text-[15px] text-ink outline-none transition-all duration-300 placeholder:text-ink-faint hover:border-primary-light focus:border-primary focus:bg-white focus:shadow-[0_0_0_4px_rgba(90,169,230,.18)]"
      />
    </label>
  );
}
