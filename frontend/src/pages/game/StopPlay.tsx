import { useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import IntroGame from "../../components/game/IntroGame";
import QuizGame, { type QuizQuestionData } from "../../components/game/QuizGame";
import FindDetailGame, { type FindDetailData } from "../../components/game/FindDetailGame";
import VictoryGame from "../../components/game/VictoryGame";
import { getRouteById, type RouteStop } from "../../data/routes";
import { calculateStars, type GameChallengeResult } from "../../utils/gameUtils";
import fallbackImg from "../../../assets/Dani.jpg";

type Phase =
  | { kind: "story" }
  | { kind: "challenge"; index: number }
  | { kind: "victory" };

type LocalChallenge =
  | { kind: "quiz"; data: QuizQuestionData; label: string }
  | { kind: "detail"; data: FindDetailData; label: string };

const STARTING_LIVES = 3;

// TODO: sostituire con i dati reali del RoutePackage / GameService
function buildMockChallenges(stop: RouteStop): LocalChallenge[] {
  return [
    {
      kind: "quiz",
      label: "Quiz",
      data: {
        id: `${stop.id}-quiz`,
        points: 50,
        timeLimitSeconds: 18,
        question: `Quale dettaglio caratterizza ${stop.shortName}?`,
        options: [
          { id: "opt-1", label: "Architettura storica" },
          { id: "opt-2", label: "Stazione ferroviaria" },
          { id: "opt-3", label: "Parco acquatico" },
          { id: "opt-4", label: "Centro commerciale" },
        ],
        correctOptionId: "opt-1",
        mascotHint: "Ricordi la storia? Fidati dell'istinto!",
      },
    },
    {
      kind: "detail",
      label: "Foto",
      data: {
        id: `${stop.id}-detail`,
        points: 50,
        instruction: `Inquadra un dettaglio tipico di ${stop.shortName}!`,
        viewfinderHint: "Centra il cerchio azzurro",
        mascotMessage: "Occhio aperto!",
        referenceImageUrl: fallbackImg,
        similarityThreshold: 0.5,
      },
    },
  ];
}

export default function StopPlay() {
  const { id = "", stopId = "" } = useParams();
  const navigate = useNavigate();

  const route = getRouteById(id);
  const stop = useMemo(
    () => route?.stops.find((s) => String(s.id) === stopId) ?? null,
    [route, stopId],
  );
  const challenges = useMemo(
    () => (stop ? buildMockChallenges(stop) : []),
    [stop],
  );

  const [phase, setPhase] = useState<Phase>({ kind: "story" });
  const [lives, setLives] = useState(STARTING_LIVES);
  const [results, setResults] = useState<GameChallengeResult[]>([]);

  if (!route || !stop) {
    return <Navigate to={route ? `/percorso/${id}/gioca` : "/home"} replace />;
  }

  const totalSteps = 1 + challenges.length;
  const exitToMap = () => navigate(`/percorso/${id}/gioca`, { replace: true });

  function handleChallengeComplete(index: number, result: GameChallengeResult) {
    setResults((prev) => [...prev, result]);
    if (!result.success && challenges[index]?.kind === "quiz") {
      setLives((prev) => Math.max(0, prev - 1));
    }
    if (index + 1 < challenges.length) {
      setPhase({ kind: "challenge", index: index + 1 });
    } else {
      setPhase({ kind: "victory" });
    }
  }

  if (phase.kind === "story") {
    return (
      <IntroGame
        key={stop.id}
        stop={{
          order: stop.order,
          title: stop.name,
          imageUrl: fallbackImg,
          text: `Storia di ${stop.name}. Quando integreremo il backend arriverà dal RoutePackage.`,
          funFact: "Lo sapevi? Ogni tappa sblocca una carta collezionabile.",
          audioDurationSeconds: 45,
        }}
        totalSteps={totalSteps}
        onExit={exitToMap}
        onContinue={() =>
          setPhase(
            challenges.length > 0
              ? { kind: "challenge", index: 0 }
              : { kind: "victory" },
          )
        }
      />
    );
  }

  if (phase.kind === "challenge") {
    const current = challenges[phase.index];
    if (!current) return <Navigate to={`/percorso/${id}/gioca`} replace />;

    if (current.kind === "quiz") {
      return (
        <QuizGame
          key={current.data.id}
          quiz={current.data}
          stepIndex={phase.index + 2}
          totalSteps={totalSteps}
          lives={lives}
          onComplete={(r) => handleChallengeComplete(phase.index, r)}
          onExit={exitToMap}
        />
      );
    }

    return (
      <FindDetailGame
        key={current.data.id}
        detail={current.data}
        onComplete={(r) => handleChallengeComplete(phase.index, r)}
        onExit={exitToMap}
      />
    );
  }

  const bonusPoints = results.reduce((sum, r) => sum + r.points, 0);
  const maxBonusPoints = challenges.reduce((sum, c) => sum + c.data.points, 0);
  const isLast = stop.order >= route.stops.length;
  const remaining = route.stops.length - stop.order;
  const bonusLabel = challenges.map((c) => c.label).join(" + ") || "Sfide";

  return (
    <VictoryGame
      stars={calculateStars(bonusPoints, maxBonusPoints)}
      data={{
        headline: "Tappa conquistata!",
        placeName: stop.name,
        card: {
          number: stop.order,
          title: stop.shortName,
          imageUrl: fallbackImg,
          isNew: true,
        },
        stagePoints: 80,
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
