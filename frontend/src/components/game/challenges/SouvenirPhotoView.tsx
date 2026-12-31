import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import type { SouvenirPhotoChallenge } from "../../../core/challenges/products/SouvenirPhotoChallenge";
import type { ChallengeRenderProps } from "../../../core/challenges/IChallenge";
import Mascot from "../../brand/Mascot";
import Button from "../../ui/Button";
import GameExitModal from "../GameExitModal";
import GameTopBar from "../GameTopBar";
import QuizQuestionCard from "../QuizQuestionCard";

export default function SouvenirPhotoView({
  challenge,
  stepIndex,
  totalSteps,
  onComplete,
  onExit,
}: ChallengeRenderProps & { challenge: SouvenirPhotoChallenge }) {
  const def = challenge.definition;
  const inputRef = useRef<HTMLInputElement>(null);
  const startedAtRef = useRef(0);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [showExit, setShowExit] = useState(false);

  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);

  useEffect(() => {
    startedAtRef.current = performance.now();
  }, []);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const finish = (taken: boolean) =>
    onComplete({
      answer: { type: "photo", taken },
      success: taken,
      points: taken ? def.points : 0,
      elapsedMs: startedAtRef.current
        ? performance.now() - startedAtRef.current
        : 0,
      ...(photo ? { photo } : {}),
    });

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-secondary/10">
      <header className="shrink-0 px-4 pt-[max(2.25rem,env(safe-area-inset-top))] pb-3">
        <GameTopBar
          currentStep={stepIndex + 1}
          totalSteps={totalSteps}
          onClose={() => setShowExit(true)}
        />
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-3">
        <QuizQuestionCard
          categoryLabel="FOTO RICORDO"
          points={def.points}
          question={def.instruction}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setPhoto(file);
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="relative mx-auto flex aspect-square w-full max-w-[300px] items-center justify-center overflow-hidden rounded-[28px] border-4 border-dashed border-secondary/50 bg-white shadow-soft"
        >
          {preview ? (
            <img
              src={preview}
              alt="La tua foto ricordo"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex flex-col items-center gap-2 font-bold text-secondary-darker">
              <Icon icon="lucide:camera" className="h-12 w-12" />
              Tocca per scattare
            </span>
          )}
        </button>
        {preview && (
          <button
            type="button"
            className="text-sm font-bold text-secondary-darker underline"
            onClick={() => inputRef.current?.click()}
          >
            Rifai la foto
          </button>
        )}
      </main>

      <footer className="relative z-20 shrink-0 px-4 pt-2 pb-6">
        <Mascot
          variant="felice"
          imgClassName="h-16 w-16 object-contain"
          bubbleClassName="text-sm!"
        >
          {preview
            ? "Che bella! La salvo nel tuo diario, resta solo sul telefono."
            : (def.mascotHint ?? "Mettiti in posa con il monumento!")}
        </Mascot>
        <Button type="button" disabled={!photo} onClick={() => finish(true)}>
          Salva nel diario
        </Button>
        <button
          type="button"
          onClick={() => finish(false)}
          className="mt-3 w-full text-center text-sm font-bold text-text-darker"
        >
          Salta la foto
        </button>
      </footer>

      <GameExitModal
        open={showExit}
        onCancel={() => setShowExit(false)}
        onConfirm={() => {
          setShowExit(false);
          onExit();
        }}
      />
    </div>
  );
}
