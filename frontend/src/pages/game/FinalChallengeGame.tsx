import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { Icon } from "@iconify/react";
import type { FinaleAnswers, RoutePackage, StopColor } from "@geoheritage/types";
import Mascot from "../../components/brand/Mascot";
import BossFight from "../../components/game/BossFight";
import SortableList, { type SortableItem } from "../../components/game/challenges/SortableList";
import TreasureChestSvg from "../../components/game/TreasureChestSvg";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import { game } from "../../composition";
import { useGameSession } from "../../hooks/useGameSession";
import { answerHash } from "../../utils/crypto";

const BADGE_BG_COLOR: Record<StopColor, string> = {
  secondary: "#22b8a5",
  primary: "#ff8a3d",
  yellow: "#f7e1ab",
  coral: "#e9a18b",
  navy: "#b9d8ef",
};

/** Rimescolamento deterministico: le carte non partono mai già in ordine di id. */
function shuffleDeterministic<T extends { id: string }>(items: T[]) {
  const out = [...items].sort((a, b) => a.id.localeCompare(b.id));
  if (out.length > 1) {
    const first = out.shift();
    if (first) out.push(first);
  }
  return out;
}

function ChestStage({
  pkg,
  onDone,
}: {
  pkg: RoutePackage;
  onDone: (order: string[], solved: boolean) => void;
}) {
  const chest = pkg.finale.chest!;
  const initialItems = useMemo<SortableItem[]>(
    () =>
      shuffleDeterministic(pkg.stops).map((s) => ({
        id: s.id,
        label: s.card.title || s.shortName,
        extra: (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: BADGE_BG_COLOR[s.color] }}
            aria-hidden="true"
          >
            <Icon icon="lucide:landmark" className="h-5 w-5" />
          </div>
        ),
      })),
    [pkg],
  );

  const [items, setItems] = useState<SortableItem[]>(initialItems);
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [chestState, setChestState] = useState<"idle" | "wrong" | "open">("idle");
  const [feedback, setFeedback] = useState("Ricordi le date delle storie? In alto la più antica!");

  async function handleOpenChest() {
    if (chestState === "open") {
      onDone(items.map((i) => i.id), true);
      return;
    }

    const order = items.map((i) => i.id);
    const ok = (await answerHash(pkg.answerSalt, "chest", order.join(","))) === chest.answerHash;
    if (ok) {
      setChestState("open");
      setFeedback("Ce l'hai fatta! Il tesoro è tuo!");
      navigator.vibrate?.([80, 40, 80, 40, 200]);
      return;
    }

    const nextAttempt = attemptsUsed + 1;
    setAttemptsUsed(nextAttempt);
    setChestState("wrong");
    navigator.vibrate?.(200);
    if (nextAttempt >= chest.maxAttempts) {
      setFeedback("Tentativi finiti: proseguiamo comunque!");
      window.setTimeout(() => onDone(order, false), 1000);
    } else {
      const left = chest.maxAttempts - nextAttempt;
      setFeedback(
        left === 1
          ? "Non si apre… ultimo tentativo!"
          : `Non è ancora l'ordine giusto: ancora ${left} tentativi!`,
      );
    }
  }

  const attemptsExhausted = attemptsUsed >= chest.maxAttempts;

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-linear-to-b from-[#1c5872] via-[#126b75] to-[#098477]">
      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-108 flex-1 flex-col overflow-y-auto px-5 pt-5 pb-3">
        <header className="shrink-0 text-center">
          <span className="inline-flex rounded-full bg-primary px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-white">
            SFIDA FINALE
          </span>
          <h1 className="mt-2 text-[29px] leading-tight tracking-tight text-white">
            Apri il forziere!
          </h1>
          <p className="mx-auto mt-1 max-w-85 text-sm leading-snug text-white/95">
            {chest.instruction}
          </p>
        </header>

        <div aria-hidden="true" className="flex h-32 shrink-0 items-center justify-center">
          <TreasureChestSvg open={chestState === "open"} />
        </div>

        <SortableList
          items={items}
          onChange={(next) => {
            setItems(next);
            setChestState("idle");
          }}
          disabled={chestState === "open" || attemptsExhausted}
          tone={chestState === "open" ? "correct" : chestState === "wrong" ? "wrong" : "idle"}
        />

        <div className="mt-4 flex justify-center">
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 bg-white/20 px-3 py-1.5 text-[11px] font-bold text-white"
          >
            <Icon icon="lucide:clock" className="h-4 w-4 stroke-[2.8]" />
            {attemptsExhausted
              ? "Tentativi esauriti"
              : `Trascina per riordinare · tentativo ${attemptsUsed + 1} di ${chest.maxAttempts}`}
          </div>
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-108 shrink-0 px-5 pt-1 pb-6">
        <Mascot variant="felice" imgClassName="h-14 w-14 object-contain" bubbleClassName="text-sm!">
          {feedback}
        </Mascot>
        <Button
          type="button"
          disabled={chestState !== "open" && attemptsExhausted}
          onClick={() => void handleOpenChest()}
        >
          {chestState === "open" ? "Continua" : "Apri il forziere"}
        </Button>
      </footer>
    </div>
  );
}

export default function FinalChallengeGame() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { pkg, run, loading } = useGameSession(id);
  const [answers, setAnswers] = useState<FinaleAnswers>({});
  const [scoreParts, setScoreParts] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const autoCompleteRef = useRef(false);

  const needsChest = Boolean(
    pkg?.finale.chest &&
      (pkg.finale.type === "chest" ||
        pkg.finale.type === "inventory" ||
        pkg.finale.type === "chest_boss"),
  );
  const needsBoss = Boolean(
    pkg?.finale.boss &&
      (pkg.finale.type === "boss" || pkg.finale.type === "chest_boss"),
  );

  const complete = useCallback(
    async (finalAnswers: FinaleAnswers, parts: number[], livesLeft: number) => {
      if (saving || !run || !pkg) return;
      setSaving(true);
      const localPoints =
        parts.length > 0
          ? Math.round((pkg.finale.points * parts.reduce((a, b) => a + b, 0)) / parts.length)
          : 0;
      const fresh = (await game.getRun(run.id)) ?? run;
      await game.completeFinale({ ...fresh, lives: livesLeft }, finalAnswers, localPoints);
      navigate(`/percorso/${id}/riepilogo/${run.id}`, { replace: true });
    },
    [id, navigate, pkg, run, saving],
  );

  useEffect(() => {
    if (
      loading ||
      !pkg ||
      !run ||
      run.completedStopIds.length < pkg.stops.length ||
      needsChest ||
      needsBoss ||
      autoCompleteRef.current
    ) {
      return;
    }
    autoCompleteRef.current = true;
    void complete({}, [], run.lives);
  }, [complete, loading, needsBoss, needsChest, pkg, run]);

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg">
        <Spinner label="Preparo la sfida finale…" />
      </main>
    );
  }
  if (!pkg || !run) return <Navigate to={`/percorso/${id}`} replace />;
  if (run.completedStopIds.length < pkg.stops.length) {
    return <Navigate to={`/percorso/${id}/gioca`} replace />;
  }

  const f = pkg.finale;

  if (needsChest && !answers.order) {
    return (
      <ChestStage
        pkg={pkg}
        onDone={(order, solved) => {
          const part = solved ? 1 : 1 / 3;
          if (needsBoss) {
            setAnswers({ order });
            setScoreParts([part]);
          } else {
            void complete({ order }, [part], run.lives);
          }
        }}
      />
    );
  }

  if (needsBoss && f.boss) {
    return (
      <BossFight
        name={f.boss.name}
        questions={f.boss.questions}
        salt={pkg.answerSalt}
        lives={run.lives}
        onDone={(bossAnswers, livesLeft) => {
          const totalQ = f.boss!.questions.length;
          const wrong = Math.max(0, run.lives - livesLeft);
          const part = totalQ > 0 ? Math.max(0, bossAnswers.length - wrong) / totalQ : 0;
          void complete({ ...answers, boss: bossAnswers }, [...scoreParts, part], livesLeft);
        }}
      />
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg">
      <Spinner label="Apro il forziere…" />
    </main>
  );
}
