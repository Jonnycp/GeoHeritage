import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import PageHeader from "../../components/layout/PageHeader";
import SyncQueueCard from "../../components/profile/SyncQueueCard";
import Mascot from "../../components/brand/Mascot";
import Button from "../../components/ui/Button";
import Toast from "../../components/ui/Toast";
import { MOCK_PENDING_ITEMS} from "../../data/mockSync";
import {type PendingSyncItem} from "@geoheritage/types"

export default function Sync() {
  const navigate = useNavigate();

  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== "undefined" && !navigator.onLine,
  );
  const [items, setItems] = useState<PendingSyncItem[]>(MOCK_PENDING_ITEMS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const pendingItems = items.filter((item) => item.status !== "synced");
  const allSynced = pendingItems.length === 0;

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  }

  async function handleRetrySync() {
    if (isSyncing) return;

    if (allSynced) {
      navigate(-1);
      return;
    }

    if (isOffline) {
      showToast("Ancora nessuna connessione. Puoi continuare a giocare!");
      return;
    }

    setIsSyncing(true);
    setItems((prev) =>
      prev.map((item) =>
        item.status === "synced" ? item : { ...item, status: "syncing" },
      ),
    );

    try {
      for (const pending of pendingItems) {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        setItems((prev) =>
          prev.map((item) =>
            item.id === pending.id ? { ...item, status: "synced" } : item,
          ),
        );
      }
      showToast("Tutti i progressi sono stati sincronizzati!");
    } catch {
      setItems((prev) =>
        prev.map((item) =>
          item.status === "syncing" ? { ...item, status: "pending" } : item,
        ),
      );
      showToast("Errore durante l'invio. Riprova tra poco.");
    } finally {
      setIsSyncing(false);
    }
  }

  const mascotMessage = allSynced
    ? "Tutto inviato! I tuoi punti sono al sicuro sul profilo."
    : isSyncing
      ? "Sto inviando i tuoi progressi, un attimo..."
      : "Niente rete? Nessun problema: appena torna, invio tutto io!";

  const ctaLabel = isSyncing
    ? "Sincronizzazione..."
    : allSynced
      ? "Torna indietro"
      : isOffline
        ? "Riprova ora"
        : "Sincronizza ora";

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-bg">
      {/* 1. HEADER */}
      <div className="shrink-0 px-4 pt-9 pb-2">
        <PageHeader title="Sincronizzazione" />
      </div>

      {/* 2. CORPO SCROLLABILE */}
      <main className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-3 pb-4">
        {/* Mascotte gabbiano + fumetto */}
        <Mascot
          variant="felice"
          imgClassName="w-28 shrink-0"
          bubbleClassName="mb-0 text-sm"
        >
          {mascotMessage}
        </Mascot>

        {/* Banner stato connessione */}
        <div
          className={`flex items-center gap-3.5 rounded-[22px] border-2 px-4 py-3.5 shadow-soft transition-colors ${
            isOffline
              ? "border-paper-border bg-paper"
              : "border-secondary/40 bg-secondary/10"
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm ${
              isOffline ? "bg-primary-darker" : "bg-secondary"
            }`}
          >
            <Icon
              icon={isOffline ? "lucide:wifi-off" : "lucide:wifi"}
              className="h-5 w-5 stroke-[2.2]"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p
              className={`text-base font-extrabold leading-tight ${
                isOffline ? "text-paper-text" : "text-secondary-darker"
              }`}
            >
              {isOffline
                ? "Sei offline"
                : allSynced
                  ? "Tutto sincronizzato"
                  : "Connessione attiva"}
            </p>
            <p
              className={`mt-0.5 text-xs font-semibold ${
                isOffline ? "text-paper-text/80" : "text-secondary-darker/80"
              }`}
            >
              {isOffline
                ? "Puoi continuare a giocare"
                : allSynced
                  ? "Nessun elemento in attesa di invio"
                  : "Premi il pulsante qui sotto per inviare i dati"}
            </p>
          </div>
        </div>

        {/* Card "In attesa di invio" */}
        <SyncQueueCard items={items} />

        {/* Pillola verde "Percorso e mappa già scaricati" */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-secondary/15 px-4 py-2 text-xs font-extrabold text-secondary-darker shadow-xs">
            <Icon icon="lucide:check" className="h-4 w-4 shrink-0 stroke-[2.8]" />
            <span>Percorso e mappa già scaricati</span>
          </div>
        </div>
      </main>

      {/* 3. PULSANTE IN BASSO */}
      <footer className="relative z-20 shrink-0 px-4 pt-2 pb-7">
        <Button
          type="button"
          variant={allSynced ? "secondary" : "primary"}
          disabled={isSyncing}
          onClick={handleRetrySync}
          className={isSyncing ? "cursor-wait" : "cursor-pointer"}
        >
          {ctaLabel}
        </Button>
      </footer>

      {/* Toast feedback */}
      {toastMessage && <Toast message={toastMessage} />}
    </div>
  );
}