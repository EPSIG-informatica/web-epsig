"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useT } from "@/components/lang-provider";
import { prefersNoAutoplay, whenLoaded } from "@/lib/when-loaded";

export type VideoSource = { src: string; type: string; media?: string };

const HOLD = 2200;

/**
 * Vídeo mudo que se repite mientras está en pantalla, dentro de un marco de ventana. Con `from` y
 * `to` repite solo ese tramo, con una pausa al final para poder leer la pantalla. No arranca solo
 * si el visitante ha pedido reducir el movimiento o ahorrar datos, y siempre se puede pausar.
 * El vídeo no se descarga hasta que la página ha cargado y se ve; mientras, está la imagen.
 */
export default function LoopVideo({
  sources,
  poster,
  label,
  ratio,
  sizes,
  from = 0,
  to,
  address,
  eager = false,
  className = "",
}: {
  /** Por orden de preferencia: el navegador usa el primero que admite. */
  sources: VideoSource[];
  poster: string;
  /** Describe lo que se ve. */
  label: string;
  /** Proporción del vídeo, p. ej. "16 / 9". */
  ratio: string;
  /** Ancho con el que se ve, para pedir la imagen justa. */
  sizes: string;
  from?: number;
  to?: number;
  /** Dirección que se enseña en la barra de la ventana. */
  address?: string;
  /** La imagen se ve nada más entrar: no esperar a cargarla. */
  eager?: boolean;
  className?: string;
}) {
  const t = useT();
  const videoRef = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (prefersNoAutoplay()) stopped.current = true;

    let visible = false;
    let loaded = false;
    let timer = 0;
    const play = () => {
      if (!loaded || !visible || stopped.current || document.hidden) return;
      video.play().catch(() => {});
    };
    const restart = () => {
      if (timer) return;
      video.pause();
      timer = window.setTimeout(() => {
        timer = 0;
        video.currentTime = from;
        play();
      }, HOLD);
    };
    const check = () => {
      if (video.currentTime < from - 0.2) video.currentTime = from;
      else if (to && video.currentTime >= to) restart();
    };
    const sync = () => setPlaying(!stopped.current);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !timer) play();
        else if (!visible) video.pause();
      },
      { threshold: 0.3 },
    );
    io.observe(video);
    const cancelLoad = whenLoaded(() => {
      loaded = true;
      play();
    });
    video.addEventListener("play", sync);
    video.addEventListener("play", check);
    video.addEventListener("timeupdate", check);
    video.addEventListener("ended", restart);
    document.addEventListener("visibilitychange", play);
    return () => {
      io.disconnect();
      cancelLoad();
      window.clearTimeout(timer);
      video.removeEventListener("play", sync);
      video.removeEventListener("play", check);
      video.removeEventListener("timeupdate", check);
      video.removeEventListener("ended", restart);
      document.removeEventListener("visibilitychange", play);
    };
  }, [from, to]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    stopped.current = playing;
    setPlaying(!playing);
    if (playing) video.pause();
    else video.play().catch(() => {});
  }

  return (
    <div className={`overflow-hidden rounded-2xl border border-white/10 bg-surface-dark shadow-[0_40px_80px_-40px_rgba(7,16,31,.75)] ${className}`}>
      <div className="flex h-11 items-center gap-3 bg-[#1b3557] pr-1.5 pl-4">
        <span className="flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="h-2.5 w-2.5 rounded-full bg-white/35" />
          ))}
        </span>
        {address && <span className="truncate text-[13px] text-mist-soft">{address}</span>}
        <button
          type="button"
          onClick={toggle}
          className="ml-auto grid h-11 w-11 shrink-0 cursor-pointer place-items-center text-mist-soft transition-colors hover:text-white"
          aria-label={playing ? t("Pausar vídeo", "Pausar el vídeo", "Pause video") : t("Reproducir vídeo", "Reproduir el vídeo", "Play video")}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
            {playing ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5Z" />}
          </svg>
        </button>
      </div>
      <div className="relative" style={{ aspectRatio: ratio }}>
        <Image src={poster} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} className="object-cover" />
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          preload="none"
          aria-label={label}
        >
          {sources.map((source) => (
            <source key={source.src} {...source} src={from ? `${source.src}#t=${from}` : source.src} />
          ))}
        </video>
      </div>
    </div>
  );
}
