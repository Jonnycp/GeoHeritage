import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import PageHeader from "../../components/layout/PageHeader";
import SyncQueueCard, {
  type PendingSyncItem,
} from "../../components/ui/SyncQueueCard";

import gabbianoFelice from "../../../assets/mascot/gabbianoFelice.svg";

export interface SyncPageProps {
  initialItems?: PendingSyncItem[];
  offlineMapReady?: boolean;
  offlineMapLabel?: string;
  forceOffline?: boolean; // opzionale per pilotare/testare lo stato offline
  onSyncItems?: (items: PendingSyncItem[]) => Promise<void>;
}

const MOCK_PENDING_ITEMS: PendingSyncItem[] = [
  {
    id: "stage-3",
    type: "stage",
    title: "Tappa 3 completata",
    subtitle: "+80 punti",
    status: "pending",
  },
  {
    id: "quiz-3",
    type: "quiz",
    title: "Quiz lampo",
    subtitle: "+50 punti",
    status: "pending",
  },
  {
    id: "photo-3",
    type: "photo",
    title: "Foto · Basilica",
    subtitle: "Dettaglio trovato",
    status: "pending",
  },
];

export default function Sync({
  initialItems = MOCK_PENDING_ITEMS,
  offlineMapReady = true,
  offlineMapLabel = "Percorso e mappa già scaricati",
  forceOffline,
  onSyncItems,
}: SyncPageProps) {
  const navigate = useNavigate();

  const [browserOffline, setBrowserOffline] = useState(
    () => typeof navigator !== "undefined" && !navigator.onLine
  );
  const [items, setItems] = useState<PendingSyncItem[]>(initialItems);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isOffline = forceOffline ?? browserOffline;
  const pendingItems = items.filter((item) => item.status !== "synced");
  const allSynced = pendingItems.length === 0;

  // Ascolta in tempo reale quando il telefono perde o ritrova connessione
  useEffect(() => {
    const handleOnline = () => setBrowserOffline(false);
    const handleOffline = () => setBrowserOffline(true);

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
        item.status === "synced" ? item : { ...item, status: "syncing" }
      )
    );

    try {
      if (onSyncItems) {
        await onSyncItems(pendingItems);
        setItems((prev) => prev.map((item) => ({ ...item, status: "synced" })));
      } else {
        // Invio progressivo simulato finché non colleghi l'API del backend
        for (const pending of pendingItems) {
          await new Promise((resolve) => window.setTimeout(resolve, 450));
          setItems((prev) =>
            prev.map((item) =>
              item.id === pending.id ? { ...item, status: "synced" } : item
            )
          );
        }
      }
      showToast("Tutti i progressi sono stati sincronizzati!");
    } catch {
      setItems((prev) =>
        prev.map((item) =>
          item.status === "syncing" ? { ...item, status: "pending" } : item
        )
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
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#faf4d5] via-[#f4f7e4] to-[#daf0ea]">
      {/* 1. HEADER */}
      <div className="shrink-0 px-4 pt-9 pb-2">
        <PageHeader title="Sincronizzazione" onBack={() => navigate(-1)} />
      </div>

      {/* 2. CORPO SCROLLABILE */}
      <main className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-3 pb-4">
        {/* Mascotte gabbiano + fumetto */}
        <div className="flex items-center gap-3 px-1">
          <img
            src={gabbianoFelice}
            alt="Mascotte gabbiano"
            className="h-26 w-26 shrink-0 object-contain drop-shadow-sm"
          />

          <div className="flex-1 rounded-[22px] border-2 border-[#d4a55a] bg-[#fdf4df] px-4 py-3.5 text-sm font-bold leading-snug text-[#5c3d1e] shadow-soft">
            {mascotMessage}
          </div>
        </div>

        {/* Banner stato connessione */}
        <div
          className={`flex items-center gap-3.5 rounded-[22px] border-2 px-4 py-3.5 shadow-soft transition-colors ${
            isOffline
              ? "border-[#e6c473] bg-[#fef4d6]"
              : "border-[#8bd8c8] bg-[#e3f7f2]"
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm ${
              isOffline ? "bg-[#c85a17]" : "bg-[#1aa994]"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <line x1="12" y1="20" x2="12.01" y2="20" />
            </svg>
          </div>

          <div className="min-w-0 flex-1">
            <p
              className={`text-base font-extrabold leading-tight ${
                isOffline ? "text-[#6e310c]" : "text-[#126256]"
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
                isOffline ? "text-[#8c4b1f]" : "text-[#1e7b6d]"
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
        {offlineMapReady && (
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#e5f6ef] px-4 py-2 text-xs font-extrabold text-[#1a7a5c] shadow-xs">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 shrink-0"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{offlineMapLabel}</span>
            </div>
          </div>
        )}
      </main>

      {/* 3. PULSANTE IN BASSO */}
      <footer className="relative z-20 shrink-0 px-4 pt-2 pb-7">
        <button
          type="button"
          disabled={isSyncing}
          onClick={handleRetrySync}
          className={`w-full rounded-full px-6 py-4 text-base font-bold text-white transition-all duration-200 ${
            isSyncing
              ? "cursor-wait bg-primary/70"
              : allSynced
                ? "cursor-pointer bg-[#1aa994] shadow-[0_6px_20px_rgba(26,169,148,0.38)] active:scale-[0.98]"
                : "cursor-pointer bg-primary shadow-[0_6px_20px_rgba(255,122,41,0.45)] active:scale-[0.98]"
          }`}
        >
          {ctaLabel}
        </button>
      </footer>

      {/* Toast feedback */}
      {toastMessage && (
        <div className="pointer-events-none fixed inset-x-4 bottom-24 z-40 flex justify-center">
          <div className="rounded-full bg-text px-5 py-3 text-xs font-bold text-white shadow-lg">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}