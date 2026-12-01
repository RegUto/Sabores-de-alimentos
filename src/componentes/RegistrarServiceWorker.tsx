"use client";

import { useEffect } from "react";

/**
 * Liga o ajudante offline (public/sw.js). Só na versão publicada: no modo de
 * desenvolvimento ele atrapalharia, guardando cópias de páginas que estão mudando.
 */
export function RegistrarServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Sem o ajudante o app funciona igual, só não abre sem internet.
    });
  }, []);
  return null;
}
