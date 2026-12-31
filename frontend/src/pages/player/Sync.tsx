import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import Mascot from "../../components/brand/Mascot";
import PageHeader from "../../components/layout/PageHeader";
import SyncQueueCard from "../../components/profile/SyncQueueCard";
import Button from "../../components/ui/Button";
import Toast from "../../components/ui/Toast";
import { poiRepository, syncManager } from "../../composition";
import { OutboxDAO } from "../../data/sync/OutboxDAO";
import { useAsync, useSync } from "../../hooks/useStores";

const STRATEGY_LABEL: Record<string, string> = {
  "deferred-local-queue": "Coda locale offline (IndexedDB)",
  "background-sync": "Background Sync (Service Worker)",
  "immediate-rest": "Invio REST immediato",
};

export default function Sync() {
  const navigate = useNavigate();
  const snap = useSync();
  const packs = useAsync(() => poiRepository.listPackages(), []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    void syncManager.refresh();
  }, []);

  const items = snap.items;
  const isOffline = !snap.online;
  const isSyncing = snap.syncing;
  const pendingItems = items.filter((item) => item.status === "pending" || item.status === "syncing");
  const rejectedItems = items.filter((item) => item.status === "rejected");
  const allSynced = pendingItems.length === 0 && rejectedItems.length === 0;
  const offlineCount = packs.data?.length ?? 0;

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
    const outcome = await syncManager.syncNow();
    if (outcome === "synced") {
      showToast("Tutti i progressi sono stati sincronizzati!");
    } else if (outcome === "failed") {
      showToast("Errore durante l'invio. Riprova tra poco.");
    }
  }

  async function handleClearRejected() {
    await OutboxDAO.clearRejected();
    await syncManager.refresh();
    showToast("Elementi rifiutati rimossi dalla coda.");
  }

  const mascotMessage = allSynced
    ? "Tutto inviato! I tuoi punti sono al sicuro sul profilo."
    : isSyncing
      ? "Sto inviando i tuoi progressi, un attimo..."
      : rejectedItems.length > 0 && pendingItems.length === 0
        ? "Alcuni eventi non sono stati accettati dal server."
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
      <div className="shrink-0 px-4 pt-9 pb-2">
        <PageHeader title="Sincronizzazione" />
      </div>

      <main className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-3 pb-4">
        <Mascot variant="felice" imgClassName="w-28 shrink-0" bubbleClassName="mb-0 text-sm">
          {mascotMessage}
        </Mascot>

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
              Strategia: {STRATEGY_LABEL[snap.strategy] ?? snap.strategy}
            </p>
          </div>
        </div>

        <SyncQueueCard items={items} />

        {rejectedItems.length > 0 && (
          <Button
            type="button"
            variant="danger"
            onClick={() => void handleClearRejected()}
            className="py-2.5 text-sm"
          >
            Rimuovi eventi rifiutati ({rejectedItems.length})
          </Button>
        )}

        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-secondary/15 px-4 py-2 text-xs font-extrabold text-secondary-darker shadow-xs">
            <Icon icon="lucide:check" className="h-4 w-4 shrink-0 stroke-[2.8]" />
            <span>
              {offlineCount > 0
                ? `${offlineCount} ${offlineCount === 1 ? "percorso scaricato" : "percorsi scaricati"} offline`
                : "Nessun percorso scaricato offline"}
            </span>
          </div>
        </div>
      </main>

      <footer className="relative z-20 shrink-0 px-4 pt-2 pb-7">
        <Button
          type="button"
          variant={allSynced ? "secondary" : "primary"}
          disabled={isSyncing}
          onClick={() => void handleRetrySync()}
          className={isSyncing ? "cursor-wait" : "cursor-pointer"}
        >
          {ctaLabel}
        </Button>
      </footer>

      {toastMessage && <Toast message={toastMessage} />}
    </div>
  );
}
