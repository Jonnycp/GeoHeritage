import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import gabbianoFelice from "../../../assets/mascot/gabbianoFelice.svg";
import IntroGame from "../../components/game/IntroGame";
import VictoryGame from "../../components/game/VictoryGame";
import Spinner from "../../components/ui/Spinner";
import { challengeFactory, game, localMedia } from "../../composition";
import type { ChallengeResult } from "../../core/challenges/IChallenge";
import { useGameSession } from "../../hooks/useGameSession";
import { calculateStars } from "../../utils/gameUtils";

type Phase =
  | { kind: "story" }
  | { kind: "challenge"; index: number }
  | { kind: "victory" };

/**
 * Controller della tappa: storia -> sfide create dalla HeritageChallengeFactory -> esito
 */
export default function StopPlay() {
  const { id = "", stopId = "" } = useParams();
  const navigate = useNavigate();
  const { pkg, run, loading } = useGameSession(id);
  const stop = pkg?.stops.find((s) => s.id === stopId) ?? null;
  const challenges = useMemo(
    () => (pkg && stop ? challengeFactory.createAll(stop.challenges, pkg.answerSalt) : []),
    [pkg, stop],
  );
  const [phase, setPhase] = useState<Phase | null>(null);
  const [busy, setBusy] = useState(false);
  const autoFinishRef = useRef(false);

  const current: Phase =
    phase ??
    (run && stop && run.completedStopIds.includes(stop.id)
      ? { kind: "victory" }
      : run && stop && run.checkpoint?.stopId === stop.id && run.checkpoint.challengeIndex > 0
        ? { kind: "challenge", index: run.checkpoint.challengeIndex }
        : { kind: "story" });

  const finishStop = useCallback(async () => {
    if (!run || !stop) return;
    const fresh = (await game.getRun(run.id)) ?? run;
    await game.completeStop(fresh, stop);
    setPhase({ kind: "victory" });
  }, [run, stop]);

  useEffect(() => {
    if (
      loading ||
      !pkg ||
      !stop ||
      !run ||
      current.kind !== "challenge" ||
      current.index < challenges.length ||
      autoFinishRef.current
    ) {
      return;
    }
    autoFinishRef.current = true;
    void finishStop();
  }, [challenges.length, current, finishStop, loading, pkg, run, stop]);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg">
        <Spinner label="Carico la tappa…" />
      </main>
    );
  }
  if (!pkg || !stop || !run) return <Navigate to={`/percorso/${id}/gioca`} replace />;

  const totalSteps = 1 + challenges.length;
  const exitToMap = () => navigate(`/percorso/${id}/gioca`, { replace: true });

  async function handleResult(index: number, result: ChallengeResult) {
    if (busy || !run || !stop || !pkg) return;
    const ch = challenges[index];
    if (!ch) return;
    setBusy(true);
    try {
      const fresh = (await game.getRun(run.id)) ?? run;
      await game.completeChallenge(
        fresh,
        stop,
        ch.id,
        result.answer,
        result.success,
        result.points,
        result.elapsedMs,
      );
      if (result.photo) {
        await localMedia.add({
          runId: fresh.id,
          routeId: pkg.id,
          stopId: stop.id,
          blob: result.photo,
          caption: `${stop.shortName} · ${ch.label}`,
          selfie: false,
        });
      }
      if (index + 1 < challenges.length) {
        setPhase({ kind: "challenge", index: index + 1 });
      } else {
        await finishStop();
      }
    } finally {
      setBusy(false);
    }
  }

  if (current.kind === "story") {
    return (
      <IntroGame
        key={stop.id}
        stop={{
          order: stop.order,
          title: stop.story.title || stop.name,
          imageUrl: stop.imageUrl || gabbianoFelice,
          text: stop.story.text,
          funFact: stop.story.funFact,
          audioUrl: stop.story.audioUrl,
          audioDurationSeconds: stop.story.audioDurationSeconds,
        }}
        totalSteps={totalSteps}
        onExit={exitToMap}
        onContinue={() =>
          challenges.length > 0
            ? setPhase({ kind: "challenge", index: 0 })
            : void finishStop()
        }
      />
    );
  }

  if (current.kind === "challenge") {
    const ch = challenges[current.index];
    if (!ch) {
      return (
        <main className="flex min-h-dvh items-center justify-center bg-bg">
          <Spinner label="Salvo il progresso…" />
        </main>
      );
    }
    return (
      <>
        {ch.render({
          stepIndex: current.index + 1,
          totalSteps,
          stopOrder: stop.order,
          stopName: stop.name,
          lives: run.lives,
          onComplete: (r) => void handleResult(current.index, r),
          onExit: exitToMap,
        })}
      </>
    );
  }

  const results = run.challengeResults.filter((r) => r.stopId === stop.id);
  const bonusPoints = results.reduce((sum, r) => sum + r.points, 0);
  const maxBonusPoints = stop.challenges.reduce((sum, c) => sum + c.points, 0);
  const isLast = run.completedStopIds.length >= pkg.stops.length;
  const remaining = Math.max(0, pkg.stops.length - run.completedStopIds.length);
  const bonusLabel = [...new Set(challenges.map((c) => c.label))].join(" + ") || "Sfide";

  return (
    <VictoryGame
      stars={run.starsByStopId[stop.id] ?? calculateStars(bonusPoints, maxBonusPoints)}
      data={{
        headline: "Tappa conquistata!",
        placeName: stop.name,
        card: {
          number: stop.order,
          title: stop.card.title || stop.shortName,
          imageUrl: stop.card.imageUrl ?? stop.imageUrl ?? gabbianoFelice,
          isNew: true,
        },
        stagePoints: stop.arrivalPoints,
        bonusPoints,
        maxBonusPoints,
        bonusLabel,
        mascotMessage: isLast
          ? "Hai raccolto tutte le carte: ora il tesoro ti aspetta!"
          : `Bravissimo! ${remaining === 1 ? "Ancora una tappa" : `Ancora ${remaining} tappe`} e il tesoro è tuo!`,
        ctaLabel: isLast ? "Alla sfida finale" : "Prossima tappa",
      }}
      onNextStage={() =>
        navigate(
          isLast ? `/percorso/${id}/finale` : `/percorso/${id}/gioca`,
          { replace: true },
        )
      }
    />
  );
}
