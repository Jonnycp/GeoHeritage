interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

// Chrome/Android: l'evento arriva una sola volta, va intercettato subito all'avvio.
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferred = e as BeforeInstallPromptEvent;
  for (const l of listeners) l();
});
window.addEventListener("appinstalled", () => {
  deferred = null;
  for (const l of listeners) l();
});

export const canPromptInstall = () => deferred !== null;
export function onInstallAvailability(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export async function promptInstall() {
  if (!deferred) return "unavailable" as const;
  await deferred.prompt();
  const { outcome } = await deferred.userChoice;
  deferred = null;
  for (const l of listeners) l();
  return outcome;
}
