import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import DetailMissionCard from "../components/ui/DetailMissionCard";
import CameraControlsBar from "../components/ui/CameraControlsBar";
import ExitConfirmModal from "../components/ui/ExitConfirmModal";

// Controlla che i percorsi combacino con i tuoi file in frontend/assets/
import gabbianoMascot from "../../assets/mascot/gabbianoOcchiali.svg";
import mockReferenceImg from "../../assets/Dani.jpg";

type TorchCapabilities = MediaTrackCapabilities & { torch?: boolean };
type TorchConstraintSet = MediaTrackConstraintSet & { torch?: boolean };

export interface FindDetailData {
  id: string | number;
  points: number;
  badgeLabel?: string;
  instruction: string;
  viewfinderHint: string;
  mascotMessage: string;
  referenceImageUrl: string; // foto del dettaglio salvata dal DB/cache offline
  similarityThreshold?: number; // es. 0.72 per lo Step 2 ML
}

export interface FindDetailgameProps {
  detail?: FindDetailData;
  onComplete?: (result: { matched: boolean; score: number; earnedPoints: number }) => void;
}

const MOCK_DETAIL: FindDetailData = {
  id: 1,
  points: 50,
  badgeLabel: "TROVA IL DETTAGLIO",
  instruction: "Cerca l'occhio di bue sopra il portale e inquadralo!",
  viewfinderHint: "Centra il cerchio azzurro",
  mascotMessage: "Occhio aperto!",
  referenceImageUrl: mockReferenceImg,
  similarityThreshold: 0.72,
};

export default function FindDetailgame({
  detail = MOCK_DETAIL,
}: FindDetailgameProps) {
  const navigate = useNavigate();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showExitModal, setShowExitModal] = useState(false);
  const [step2Notice, setStep2Notice] = useState(false);

  // Avvia / riavvia la fotocamera quando cambia facingMode
  useEffect(() => {
    let cancelled = false;

    function stopCurrentStream() {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    async function startCamera() {
      stopCurrentStream();
      setCameraReady(false);
      setCameraError(null);
      setTorchOn(false);
      setTorchSupported(false);

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Fotocamera non disponibile su questo browser. Puoi usare la galleria in basso a sinistra."
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }

        // Controlla se il dispositivo supporta il flash/torcia
        const videoTrack = stream.getVideoTracks()[0];
        const caps = videoTrack?.getCapabilities?.() as TorchCapabilities | undefined;
        setTorchSupported(Boolean(caps?.torch));
        setCameraReady(true);
      } catch {
        if (!cancelled) {
          setCameraError(
            "Permesso fotocamera negato o nessuna camera attiva. Usa la galleria in basso a sinistra per testare."
          );
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      stopCurrentStream();
    };
  }, [facingMode]);

  async function handleToggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;

    const nextTorch = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: nextTorch } as TorchConstraintSet],
      });
      setTorchOn(nextTorch);
    } catch {
      setTorchSupported(false);
    }
  }

  // Scatta e ritaglia il quadrato centrale del mirino (pronto per MediaPipe nello Step 2)
  function handleCapture() {
    const video = videoRef.current;
    if (!video || !cameraReady || video.videoWidth === 0) return;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const cropSize = Math.floor(Math.min(vw, vh) * 0.72);
    const sx = Math.floor((vw - cropSize) / 2);
    const sy = Math.floor((vh - cropSize) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 320;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, sx, sy, cropSize, cropSize, 0, 0, 320, 320);
    setCapturedImage(canvas.toDataURL("image/jpeg", 0.9));
    setStep2Notice(false);
  }

  // Caricamento foto da galleria (ottimo anche per i test da Mac!)
  function handleGalleryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCapturedImage(reader.result);
        setStep2Notice(false);
      }
    };
    reader.readAsDataURL(file);

    // Resetta l'input così puoi ricaricare anche la stessa foto
    e.target.value = "";
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-slate-900">
      {/* 1. FEED FOTOCAMERA LIVE A TUTTO SCHERMO */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 h-full w-full object-cover ${
          facingMode === "user" ? "scale-x-[-1]" : ""
        }`}
      />

      {/* Fallback se la camera non è disponibile o in caricamento */}
      {!cameraReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#7cb9cc] via-[#b7d6d5] to-[#d9c7a7] px-8 text-center">
          <div className="rounded-3xl bg-white/90 p-5 text-sm font-semibold text-text shadow-soft backdrop-blur-sm">
            {cameraError ?? "Attivazione fotocamera in corso..."}
          </div>
        </div>
      )}

      {/* Input nascosto per la galleria */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryChange}
        className="hidden"
      />

      {/* 2. TOP BAR (X + FLASH) E CARD MISSIONE */}
      <header className="relative z-20 shrink-0 px-4 pt-9">
        <div className="flex items-center justify-between">
          {/* Bottone Chiudi */}
          <button
            type="button"
            onClick={() => setShowExitModal(true)}
            aria-label="Chiudi gioco"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-text shadow-soft transition-transform active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>

          {/* Bottone Flash / Torcia */}
          <button
            type="button"
            onClick={handleToggleTorch}
            disabled={!torchSupported}
            aria-label={torchOn ? "Spegni flash" : "Accendi flash"}
            className={`flex h-11 w-11 items-center justify-center rounded-full shadow-soft transition-all ${
              torchOn
                ? "cursor-pointer bg-[#f9c835] text-text active:scale-95"
                : torchSupported
                  ? "cursor-pointer bg-white text-text active:scale-95"
                  : "cursor-not-allowed bg-white/70 text-text/40"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5"
            >
              <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
            </svg>
          </button>
        </div>

        <DetailMissionCard
          badgeLabel={detail.badgeLabel}
          instruction={detail.instruction}
          className="mt-3.5"
        />
      </header>

      {/* 3. AREA MIRINO CENTRALE + GABBIANO */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-6">
        {/* 4 angoli bianchi arrotondati del mirino */}
        <div className="pointer-events-none relative aspect-square w-[68vw] max-w-[280px]">
          <span className="absolute top-0 left-0 h-11 w-11 rounded-tl-[26px] border-t-4 border-l-4 border-white/95 drop-shadow" />
          <span className="absolute top-0 right-0 h-11 w-11 rounded-tr-[26px] border-t-4 border-r-4 border-white/95 drop-shadow" />
          <span className="absolute bottom-0 left-0 h-11 w-11 rounded-bl-[26px] border-b-4 border-l-4 border-white/95 drop-shadow" />
          <span className="absolute right-0 bottom-0 h-11 w-11 rounded-br-[26px] border-r-4 border-b-4 border-white/95 drop-shadow" />
        </div>

        {/* Pillola suggerimento sotto il mirino */}
        <div className="pointer-events-none mt-4 rounded-full border border-white/60 bg-white/35 px-4 py-1.5 text-sm font-bold text-white shadow-soft backdrop-blur-md">
          {detail.viewfinderHint}
        </div>

        {/* Gabbiano + fumetto "Occhio aperto!" in basso a destra */}
        <div className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-2">
          <div className="rounded-full border-2 border-[#d4a55a] bg-[#fdf4df] px-3.5 py-1.5 text-xs font-extrabold text-text shadow-soft">
            {detail.mascotMessage}
          </div>
          <img
            src={gabbianoMascot}
            alt="Mascotte gabbiano"
            className="h-16 w-16 object-contain drop-shadow"
          />
        </div>
      </main>

      {/* 4. CONTROLLI FOTOCAMERA IN BASSO */}
      <footer className="relative z-20 shrink-0">
        <CameraControlsBar
          canCapture={cameraReady}
          onOpenGallery={() => fileInputRef.current?.click()}
          onCapture={handleCapture}
          onFlipCamera={() =>
            setFacingMode((prev) =>
              prev === "environment" ? "user" : "environment"
            )
          }
        />
      </footer>

      {/* 5. ANTEPRIMA FOTO SCATTATA / SCELTA (pronta per il confronto ML dello Step 2) */}
      {capturedImage && (
        <div className="fixed inset-0 z-40 flex flex-col bg-slate-950/90 p-5 pt-12 backdrop-blur-sm">
          <p className="text-center text-xs font-extrabold tracking-wide text-white/70 uppercase">
            Anteprima scatto nel mirino
          </p>

          <div className="flex flex-1 items-center justify-center py-6">
            <img
              src={capturedImage}
              alt="Foto catturata"
              className="aspect-square w-full max-w-[320px] rounded-[28px] border-4 border-white object-cover shadow-2xl"
            />
          </div>

          {step2Notice && (
            <div className="mb-4 rounded-2xl bg-[#e2f5f2] px-4 py-3 text-center text-sm font-bold text-secondary-darker">
              Foto pronta! Nello Step 2 qui calcoliamo la Cosine Similarity con MediaPipe.
            </div>
          )}

          <div className="flex gap-3 pb-4">
            <button
              type="button"
              onClick={() => {
                setCapturedImage(null);
                setStep2Notice(false);
              }}
              className="flex-1 cursor-pointer rounded-full bg-white/15 py-4 text-base font-bold text-white transition-transform active:scale-95"
            >
              Riprova
            </button>
            <button
              type="button"
              onClick={() => setStep2Notice(true)}
              className="flex-1 cursor-pointer rounded-full bg-primary py-4 text-base font-bold text-white shadow-[0_6px_20px_rgba(255,122,41,0.45)] transition-transform active:scale-95"
            >
              Verifica dettaglio
            </button>
          </div>
        </div>
      )}

      {/* 6. ALERT CONFERMA ABBANDONO */}
      <ExitConfirmModal
        open={showExitModal}
        onCancel={() => setShowExitModal(false)}
        onConfirm={() => {
          setShowExitModal(false);
          navigate("/");
        }}
      />
    </div>
  );
}