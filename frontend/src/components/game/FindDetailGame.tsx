import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import DetailMissionCard from "./DetailMissionCard";
import GameExitModal from "./GameExitModal";
import Mascot from "../brand/Mascot";
import CameraControlsBar from "../ui/CameraControlsBar";
import Button from "../ui/Button";
import {
  compareImagesOffline,
  preloadReferenceImage,
  type ImageComparisonResult,
} from "../../utils/imageSimilarity";
import {
  cropImageToDataUrl,
  getCameraErrorMessage,
  readFileAsDataUrl,
  setTrackTorch,
  stopMediaStream,
  supportsTorch,
} from "../../utils/camera";
import type { GameChallengeResult } from "../../utils/gameUtils";

export interface FindDetailData {
  id: string;
  points: number;
  badgeLabel?: string;
  instruction: string;
  viewfinderHint: string;
  mascotMessage: string;
  referenceImageUrl: string;
  similarityThreshold?: number;
}

export interface FindDetailGameProps {
  detail: FindDetailData;
  onComplete: (result: GameChallengeResult) => void;
  onExit: () => void;
}

export default function FindDetailGame({
  detail,
  onComplete,
  onExit,
}: FindDetailGameProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const startedAtRef = useRef(0);

  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [comparisonResult, setComparisonResult] =
    useState<ImageComparisonResult | null>(null);
  const [mlError, setMlError] = useState<string | null>(null);
  const [showExitModal, setShowExitModal] = useState(false);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    preloadReferenceImage(detail.referenceImageUrl).catch(() => {});
  }, [detail.referenceImageUrl]);

  useEffect(() => {
    let cancelled = false;

    function stopCurrentStream() {
      stopMediaStream(streamRef.current);
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
    }

    async function startCamera() {
      stopCurrentStream();
      setCameraReady(false);
      setCameraError(null);
      setTorchOn(false);
      setTorchSupported(false);

      if (capturedImage) return;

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
          stopMediaStream(stream);
          return;
        }

        streamRef.current = stream;

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }

        setTorchSupported(supportsTorch(stream));
        setCameraReady(true);
      } catch (error) {
        stopMediaStream(streamRef.current);
        streamRef.current = null;
        if (videoRef.current) {
          videoRef.current.pause();
          videoRef.current.srcObject = null;
        }
        if (!cancelled) {
          setCameraError(getCameraErrorMessage(error));
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      stopCurrentStream();
    };
  }, [capturedImage, facingMode]);

  async function handleToggleTorch() {
    if (!torchSupported) return;
    const nextTorch = !torchOn;
    const ok = await setTrackTorch(streamRef.current, nextTorch);
    if (ok) setTorchOn(nextTorch);
    else setTorchSupported(false);
  }

  function handleCapture() {
    const video = videoRef.current;
    if (!video || !cameraReady || video.videoWidth === 0) return;

    const image = cropImageToDataUrl(video, video.videoWidth, video.videoHeight, {
      outputWidth: 320,
      outputHeight: 320,
      cropScale: 0.72,
      quality: 0.9,
    });
    if (!image) return;

    setCapturedImage(image);
    setComparisonResult(null);
    setMlError(null);
  }

  async function handleGalleryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setCapturedImage(dataUrl);
      setComparisonResult(null);
      setMlError(null);
    } catch {
      setMlError("Non riesco a leggere questa foto. Scegline un'altra.");
    }
  }

  async function handleVerifyDetail() {
    if (!capturedImage || isAnalyzing) return;

    setIsAnalyzing(true);
    setMlError(null);

    try {
      const result = await compareImagesOffline(
        detail.referenceImageUrl,
        capturedImage,
        detail.similarityThreshold ?? 0.5
      );
      setComparisonResult(result);
    } catch (err) {
      console.error("Errore confronto ML:", err);
      setMlError(
        "Errore nel caricamento del modello offline. Controlla che i file in public/mediapipe/ siano presenti."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleContinue() {
    if (!comparisonResult || !capturedImage) return;

    onComplete({
      success: comparisonResult.matched,
      points: comparisonResult.matched ? detail.points : 0,
      elapsedMs: startedAtRef.current ? Date.now() - startedAtRef.current : 0,
      answer: {
        type: "detail",
        similarity: comparisonResult.score,
        matched: comparisonResult.matched,
      },
      photo: capturedImage,
    });
  }

  function handleSkipChallenge() {
    onComplete({
      success: false,
      points: 0,
      elapsedMs: startedAtRef.current ? Date.now() - startedAtRef.current : 0,
      answer: {
        type: "detail",
        similarity: comparisonResult?.score ?? 0,
        matched: false,
      },
      photo: capturedImage ?? undefined,
    });
  }

  function handleRetry() {
    setCapturedImage(null);
    setComparisonResult(null);
    setMlError(null);
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-slate-900">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 h-full w-full object-cover ${
          facingMode === "user" ? "-scale-x-100" : ""
        }`}
      />

      {!cameraReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-[#7cb9cc] via-[#b7d6d5] to-[#d9c7a7] px-8 text-center">
          <div className="rounded-3xl bg-white/90 p-5 text-sm font-semibold text-text shadow-soft backdrop-blur-sm">
            {cameraError ?? "Attivazione fotocamera in corso..."}
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryChange}
        className="hidden"
      />

      <header className="relative z-20 shrink-0 px-4 pt-9">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowExitModal(true)}
            aria-label="Chiudi gioco"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-text shadow-soft transition-transform active:scale-95"
          >
            <Icon icon="lucide:x" className="h-5 w-5 stroke-[2.5]" />
          </button>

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
            <Icon icon="lucide:zap" className="h-5 w-5 [&_path]:fill-current" />
          </button>
        </div>

        <DetailMissionCard
          badgeLabel={detail.badgeLabel}
          instruction={detail.instruction}
          className="mt-3.5"
        />
      </header>

      <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-6">
        <div className="pointer-events-none relative aspect-square w-[68vw] max-w-70">
          <span className="absolute top-0 left-0 h-11 w-11 rounded-tl-[26px] border-t-4 border-l-4 border-white/95 drop-shadow" />
          <span className="absolute top-0 right-0 h-11 w-11 rounded-tr-[26px] border-t-4 border-r-4 border-white/95 drop-shadow" />
          <span className="absolute bottom-0 left-0 h-11 w-11 rounded-bl-[26px] border-b-4 border-l-4 border-white/95 drop-shadow" />
          <span className="absolute right-0 bottom-0 h-11 w-11 rounded-br-[26px] border-r-4 border-b-4 border-white/95 drop-shadow" />
        </div>

        <div className="pointer-events-none mt-4 rounded-full border border-white/60 bg-white/35 px-4 py-1.5 text-sm font-bold text-white shadow-soft backdrop-blur-md">
          {detail.viewfinderHint}
        </div>

        <div className="pointer-events-none absolute right-3 bottom-3">
          <Mascot
            variant="felice"
            imgClassName="h-16 w-16! shrink-0 object-contain drop-shadow"
            bubbleClassName="mb-0! rounded-full! border-2! px-3.5! py-1.5! text-xs! shadow-soft! before:hidden"
          >
            {detail.mascotMessage}
          </Mascot>
        </div>
      </main>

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

      {capturedImage && (
        <div className="fixed inset-0 z-40 flex flex-col bg-slate-950/92 p-5 pt-12 backdrop-blur-sm">
          <p className="text-center text-xs font-extrabold tracking-wide text-white/70 uppercase">
            Anteprima scatto nel mirino
          </p>

          <div className="flex flex-1 flex-col items-center justify-center gap-4 py-4">
            <img
              src={capturedImage}
              alt="Foto catturata"
              className={`aspect-square w-full max-w-75 rounded-[28px] border-4 object-cover shadow-2xl transition-colors ${
                comparisonResult
                  ? comparisonResult.matched
                    ? "border-[#2d7a4f]"
                    : "border-[#e5484d]"
                  : "border-white"
              }`}
            />

            {comparisonResult && (
              <div
                className={`w-full max-w-75 rounded-2xl border-2 px-4 py-3 text-center shadow-soft ${
                  comparisonResult.matched
                    ? "border-[#2d7a4f] bg-[#e6f6ee] text-[#1f5c3a]"
                    : "border-[#e5484d] bg-[#feeceb] text-[#b42318]"
                }`}
              >
                <p className="text-base font-extrabold">
                  {comparisonResult.matched
                    ? `Dettaglio trovato! +${detail.points} punti`
                    : "Non sembra lo stesso dettaglio"}
                </p>
                <p className="mt-0.5 text-xs font-bold opacity-80">
                  Somiglianza rilevata: {comparisonResult.percentage}% (soglia{" "}
                  {Math.round((detail.similarityThreshold ?? 0.5) * 100)}%)
                </p>
              </div>
            )}

            {mlError && (
              <div className="w-full max-w-75 rounded-2xl border-2 border-[#e5484d] bg-[#feeceb] px-4 py-3 text-center text-xs font-bold text-[#b42318]">
                {mlError}
              </div>
            )}
          </div>

          {((comparisonResult && !comparisonResult.matched) || mlError) && (
            <Button
              type="button"
              variant="danger"
              disabled={isAnalyzing}
              onClick={handleSkipChallenge}
              className="mb-3 py-2.5 text-sm"
            >
              Non lo trovo, salta la sfida
            </Button>
          )}

          <div className="flex gap-3 pb-4">
            {comparisonResult?.matched ? (
              <Button type="button" variant="success" onClick={handleContinue}>
                Continua
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isAnalyzing}
                  onClick={handleRetry}
                  className="flex-1"
                >
                  Riprova
                </Button>

                <Button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void handleVerifyDetail()}
                  className="flex-1"
                >
                  {isAnalyzing
                    ? "Analisi..."
                    : comparisonResult
                      ? "Rianalizza"
                      : "Verifica dettaglio"}
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      <GameExitModal
        open={showExitModal}
        onCancel={() => setShowExitModal(false)}
        onConfirm={onExit}
      />
    </div>
  );
}
