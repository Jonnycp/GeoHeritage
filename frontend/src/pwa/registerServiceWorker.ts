import { Workbox } from "workbox-window";

type Listener = () => void;
let waiting: Workbox | null = null;
const listeners = new Set<Listener>();

/** Registra il Service Worker (solo in produzione) e segnala quando c'è un aggiornamento. */
export function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || import.meta.env.VITE_MODE === "DEV") return;
  const wb = new Workbox("/sw.js", { type: "module" });
  wb.addEventListener("waiting", () => {
    waiting = wb;
    for (const l of listeners) l();
  });
  wb.addEventListener("controlling", () => window.location.reload());
  void wb.register();
}

export const updateAvailable = () => waiting !== null;
export function onUpdateAvailable(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function applyUpdate() {
  waiting?.messageSkipWaiting();
}
