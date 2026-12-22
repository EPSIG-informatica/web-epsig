import { site } from "@/lib/site";

// Cloudflare («Email Address Obfuscation») reescribe en el HTML cualquier correo que encuentra.
// El HTML deja entonces de coincidir con el que espera React (error #418), que descarta la página
// recibida y la vuelve a pintar entera en el navegador. Los comentarios `email_off` le indican que
// no toque ese fragmento; React no puede escribir comentarios en JSX, de ahí el HTML literal.
// Usa siempre estos componentes para mostrar un correo en una página.
const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const protect = (html: string) => ({ __html: `<!--email_off-->${html}<!--/email_off-->` });

/** Enlace `mailto:` al correo de la empresa. */
export function EmailLink({ className = "" }: { className?: string }) {
  const email = escapeHtml(site.email);
  return (
    <span
      dangerouslySetInnerHTML={protect(`<a href="mailto:${email}" class="${escapeHtml(className)}">${email}</a>`)}
    />
  );
}

/** Texto corrido que contiene un correo (sin enlace). */
export function TextWithEmail({ text }: { text: string }) {
  return <span dangerouslySetInnerHTML={protect(escapeHtml(text))} />;
}
