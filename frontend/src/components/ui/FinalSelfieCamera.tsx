import { useEffect, useRef, useState } from "react";
import CameraControlsBar from "./CameraControlsBar";

interface FinalSelfieCameraProps {
  onCapture: (image: string) => void;
  onClose: () => void;
}

function getCameraErrorMessage(error: unknown): string {
  const errorName = error instanceof Error ? error.name : "";

  if (errorName === "NotAllowedError" || errorName === "SecurityError") {
    return "Accesso negato. Consenti la fotocamera per localhost in Chrome e per Google Chrome in Impostazioni di Sistema > Privacy e sicurezza > Fotocamera, poi premi Riprova.";
  }
  if (errorName === "NotFoundError" || errorName === "DevicesNotFoundError") {
    return "Chrome non trova una fotocamera disponibile. Collega o attiva una fotocamera, poi premi Riprova.";
  }
  if (errorName === "NotReadableError" || errorName === "AbortError") {
    return "La fotocamera è occupata o non risponde. Chiudi le altre app che la usano e premi Riprova.";
  }
  if (errorName === "OverconstrainedError") {
    return "La fotocamera non supporta questa configurazione. Prova a cambiare fotocamera.";
  }

  return "Non riesco ad accedere alla fotocamera. Controlla i permessi e premi Riprova, oppure scegli una foto dalla galleria.";
}

function createPortraitImage(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number
): string | null {
  const cropWidth = Math.min(sourceWidth, sourceHeight * 0.75);
  const cropHeight = cropWidth / 0.75;
  const sourceX = (sourceWidth - cropWidth) / 2;
  const sourceY = (sourceHeight - cropHeight) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 640;

  const context = canvas.getContext("2d");
  if (!context) return null;

  context.drawImage(
    source,
    sourceX,
    sourceY,
    cropWidth,
    cropHeight,
    0,
    0,
    canvas.width,
    canvas.height
  );
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function FinalSelfieCamera({
  onCapture,
  onClose,
}: FinalSelfieCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    function stopStream() {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    async function startCamera() {
      stopStream();
      setCameraReady(false);
      setCameraError(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Fotocamera non disponibile. Puoi scegliere una foto dalla galleria."
        );
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch (error) {
        console.error("Errore apertura fotocamera selfie:", error);
        if (!cancelled) {
          setCameraError(getCameraErrorMessage(error));
        }
        return;
      }

      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        setCameraError("Anteprima video non disponibile. Premi Riprova.");
        return;
      }
      video.srcObject = stream;

      try {
        await video.play();
        if (!cancelled) {
          setCameraReady(true);
          setCameraError(null);
        }
      } catch (error) {
        console.error("Errore avvio anteprima selfie:", error);
        if (!cancelled) {
          setCameraError(
            "La fotocamera è collegata ma l'anteprima non si avvia. Premi Riprova."
          );
        }
      }
    }

    void startCamera();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [facingMode, retryCount]);

  async function handleRetryCamera() {
    const video = videoRef.current;
    if (streamRef.current && video) {
      try {
        await video.play();
        setCameraReady(true);
        setCameraError(null);
        return;
      } catch (error) {
        console.error("Errore riavvio anteprima selfie:", error);
        setCameraError(
          "L'anteprima non si avvia ancora. Controlla i permessi del dispositivo oppure scegli una foto dalla galleria."
        );
        return;
      }
    }

    setRetryCount((count) => count + 1);
  }

  function handleCapture() {
    const video = videoRef.current;
    if (!video || !cameraReady || video.videoWidth === 0) return;

    try {
      const image = createPortraitImage(
        video,
        video.videoWidth,
        video.videoHeight
      );
      if (!image) {
        setCameraError("Non riesco a preparare la foto. Riprova.");
        return;
      }
      onCapture(image);
    } catch (error) {
      console.error("Errore salvataggio selfie:", error);
      setCameraError("Non riesco a salvare la foto. Riprova.");
    }
  }

  function handleGalleryChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setCameraError("Non riesco a leggere questa foto. Scegline un'altra.");
        return;
      }

      const source = reader.result;
      const image = new Image();
      image.onload = () => {
        try {
          const resizedImage = createPortraitImage(
            image,
            image.naturalWidth,
            image.naturalHeight
          );
          if (!resizedImage) {
            setCameraError("Non riesco a preparare la foto. Scegline un'altra.");
            return;
          }
          onCapture(resizedImage);
        } catch (error) {
          console.error("Errore caricamento selfie dalla galleria:", error);
          setCameraError("Non riesco a preparare la foto. Scegline un'altra.");
        }
      };
      image.onerror = () => {
        setCameraError("Non riesco a leggere questa foto. Scegline un'altra.");
      };
      image.src = source;
    };
    reader.onerror = () => {
      setCameraError("Non riesco a leggere questa foto. Scegline un'altra.");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-slate-950">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 h-full w-full object-cover ${
          facingMode === "user" ? "scale-x-[-1]" : ""
        }`}
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/70 to-transparent" />

      <header className="relative z-10 flex items-center justify-between px-5 pt-10 text-white">
        <h1 className="text-xl font-extrabold">Selfie finale</h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Torna alla schermata principale"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="h-5 w-5"
          >
            <path d="m18 6-12 12M6 6l12 12" />
          </svg>
        </button>
      </header>

      {!cameraReady && (
        <div className="absolute inset-0 flex items-center justify-center px-8">
          <div className="max-w-sm rounded-2xl bg-white/90 px-5 py-4 text-center text-sm font-bold text-text shadow-soft">
            <p role={cameraError ? "alert" : "status"}>
              {cameraError ?? "Attivazione fotocamera..."}
            </p>
            {cameraError && (
              <button
                type="button"
                onClick={() => void handleRetryCamera()}
                className="mt-3 rounded-full bg-primary px-5 py-2 font-extrabold text-white"
              >
                Riprova
              </button>
            )}
          </div>
        </div>
      )}

      {cameraError && cameraReady && (
        <p
          role="alert"
          className="absolute inset-x-5 top-24 z-10 rounded-2xl bg-white/95 px-4 py-3 text-center text-sm font-bold text-text shadow-soft"
        >
          {cameraError}
        </p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryChange}
        className="hidden"
      />

      <div className="relative z-10 mt-auto">
        <CameraControlsBar
          onOpenGallery={() => fileInputRef.current?.click()}
          onCapture={handleCapture}
          onFlipCamera={() =>
            setFacingMode((current) =>
              current === "user" ? "environment" : "user"
            )
          }
          canCapture={cameraReady}
        />
      </div>
    </div>
  );
}
