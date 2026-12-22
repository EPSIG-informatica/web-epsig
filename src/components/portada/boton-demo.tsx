import type { ComponentProps } from "react";
import s from "./boton-demo.module.css";

/** Botón principal de las demostraciones: con canto y, si `hint`, con ondas que lo señalan. */
export default function BotonDemo({ hint = false, tone = "blue", ...props }: ComponentProps<"button"> & { hint?: boolean; tone?: "blue" | "light" }) {
  return (
    <span className={s.press} data-hint={hint || undefined}>
      <button type="button" {...props} className={s.button} data-tone={tone} />
    </span>
  );
}
