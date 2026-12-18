import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

// Sostituisci con il file del gabbiano con gli occhiali da sole se presente in assets/mascot/
import gabbianoMascot from "../../assets/mascot/gabbianoFelice.svg";

export interface QrErrorProps {
  title?: string;
  description?: string;
  mascotMessage?: string;
  mascotSrc?: string;
  retryLabel?: string;
  inviteLabel?: string;
  onRetryScan?: () => void;
  onSubmitInviteLink?: (inviteLink: string) => void;
}

interface QrErrorRouteState {
  title?: string;
  description?: string;
  mascotMessage?: string;
}

export default function QrError({
  title = "Codice non riconosciuto",
  description = "Questo QR non appartiene a nessun ente. Cerca quello esposto all'ingresso o nella locandina.",
  mascotMessage = "Succede! Riprova inquadrandolo bene.",
  mascotSrc = gabbianoMascot,
  retryLabel = "Scansiona di nuovo",
  inviteLabel = "Ho un link d'invito",
  onRetryScan,
  onSubmitInviteLink,
}: QrErrorProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as QrErrorRouteState | null;

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteValue, setInviteValue] = useState("");
  const [inviteError, setInviteError] = useState<string | null>(null);

  const effectiveTitle = routeState?.title ?? title;
  const effectiveDescription = routeState?.description ?? description;
  const effectiveMascotMessage = routeState?.mascotMessage ?? mascotMessage;

  function handleRetry() {
    if (onRetryScan) {
      onRetryScan();
    } else {
      navigate("/");
    }
  }

  function handleInviteSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = inviteValue.trim();
    if (!cleaned) {
      setInviteError("Inserisci un link o un codice d'invito valido.");
      return;
    }

    setInviteError(null);
    setShowInviteModal(false);
    setInviteValue("");

    if (onSubmitInviteLink) {
      onSubmitInviteLink(cleaned);
    } else {
      navigate("/", { state: { inviteLink: cleaned } });
    }
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#fceee9] via-[#f5f4f0] to-[#dff3ee]">
      {/* 1. CONTENUTO CENTRALE: ICONA QR ERRORE + TITOLO + DESCRIZIONE */}
      <main className="flex min-h-0 flex-1 flex-col items-center justify-center px-7 text-center">
        {/* Alone rosa + cerchio bordato corallo + icona QR + badge X */}
        <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-[#f8d7d3]">
          <div className="flex h-28 w-28 items-center justify-center rounded-full border-[3.5px] border-[#ef6262] bg-white shadow-soft">
            {/* Icona QR minimal corallo */}
            <svg
              viewBox="0 0 48 48"
              fill="none"
              stroke="#ef6262"
              strokeWidth={2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-12 w-12"
            >
              <rect x="8" y="8" width="12" height="12" rx="2.5" />
              <rect x="28" y="8" width="12" height="12" rx="2.5" />
              <rect x="8" y="28" width="12" height="12" rx="2.5" />
              <path d="M29 29h9v9" />
              <path d="M29 38h2" />
            </svg>
          </div>

          {/* Pallino rosso con X in basso a destra */}
          <span
            aria-hidden="true"
            className="absolute right-3 bottom-3 flex h-11 w-11 items-center justify-center rounded-full border-[3.5px] border-white bg-[#ef6262] text-white shadow-md"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </span>
        </div>

        {/* Titolo e sottotitolo */}
        <h1 className="mt-7 text-[26px] font-extrabold leading-tight tracking-tight text-text">
          {effectiveTitle}
        </h1>

        <p className="mt-3 max-w-[310px] text-sm font-semibold leading-relaxed text-text/60">
          {effectiveDescription}
        </p>
      </main>

      {/* 2. SEZIONE INFERIORE: GABBIANO + FUMETTO + AZIONI */}
      <footer className="shrink-0 px-5 pb-8">
        {/* Gabbiano + Fumetto */}
        <div className="mb-6 flex items-center gap-3">
          <img
            src={mascotSrc}
            alt="Mascotte gabbiano"
            className="h-28 w-28 shrink-0 object-contain drop-shadow-xs"
          />

          <div className="flex-1 rounded-[22px] border-2 border-[#d4a55a] bg-[#fdf4df] px-4 py-3.5 text-sm font-bold leading-snug text-[#5c3d1e] shadow-soft">
            {effectiveMascotMessage}
          </div>
        </div>

        {/* Pulsante arancione principale */}
        <button
          type="button"
          onClick={handleRetry}
          className="w-full cursor-pointer rounded-full border-b-4 border-[#d95f18] bg-primary px-6 py-4 text-base font-extrabold text-white shadow-[0_8px_20px_rgba(255,122,41,0.35)] transition-transform active:translate-y-0.5 active:scale-[0.99]"
        >
          {retryLabel}
        </button>

        {/* Link secondario "Ho un link d'invito" */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setInviteError(null);
              setShowInviteModal(true);
            }}
            className="cursor-pointer py-1 text-sm font-extrabold text-secondary-darker transition-opacity active:opacity-70"
          >
            {inviteLabel}
          </button>
        </div>
      </footer>

      {/* 3. MODALE INSERIMENTO LINK D'INVITO */}
      {showInviteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-modal-title"
          onClick={() => setShowInviteModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-6 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handleInviteSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[28px] bg-white p-6 shadow-xl"
          >
            <h2
              id="invite-modal-title"
              className="text-lg font-extrabold text-text"
            >
              Inserisci il link d&apos;invito
            </h2>
            <p className="mt-1 text-xs font-semibold text-text/60">
              Incolla qui il link o il codice che ti ha inviato l&apos;ente o un
              amico.
            </p>

            <input
              type="text"
              value={inviteValue}
              onChange={(e) => {
                setInviteValue(e.target.value);
                if (inviteError) setInviteError(null);
              }}
              placeholder="https://... oppure codice ente"
              autoFocus
              className="mt-3.5 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-semibold text-text placeholder:text-text/40 focus:border-primary focus:outline-none"
            />

            {inviteError && (
              <p className="mt-2 text-xs font-bold text-[#e5484d]">
                {inviteError}
              </p>
            )}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="flex-1 cursor-pointer rounded-full bg-slate-100 py-3 text-sm font-bold text-text transition-transform active:scale-95"
              >
                Annulla
              </button>
              <button
                type="submit"
                className="flex-1 cursor-pointer rounded-full bg-primary py-3 text-sm font-bold text-white shadow-soft transition-transform active:scale-95"
              >
                Continua
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}