"use client";

import { useEffect } from "react";

// Registra el service worker de la app del QR (public/qr-sw.js), limitado a /qr/.
export default function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/qr-sw.js", { scope: "/qr/" }).catch(() => {});
  }, []);
  return null;
}
