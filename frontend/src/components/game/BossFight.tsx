import { useState } from "react";
import { Icon } from "@iconify/react";
import type { BossQuestion } from "@geoheritage/types";
import { answerHash } from "../../utils/crypto";
import Mascot from "../brand/Mascot";
import Button from "../ui/Button";
import QuizOptionsList, { type QuizAnswerStatus } from "./QuizOptionList";
import QuizStatusBar from "./QuizStatusBar";

/** Sfida finale "Guardiano": ogni errore toglie una vita. */
export default function BossFight({
  name,
  questions,
  salt,
  lives: initialLives,
  onDone,
}: {
  name: string;
  questions: BossQuestion[];
  salt: string;
  lives: number;
  onDone: (
    answers: { questionId: string; optionId: string }[],
    livesLeft: number,
  ) => void;
}) {
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(initialLives);
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState<QuizAnswerStatus>("idle");
  const [correctId, setCorrectId] = useState<string | undefined>();
  const [answers, setAnswers] = useState<
    { questionId: string; optionId: string }[]
  >([]);

  const q = questions[index];
  if (!q) return null;

  async function confirm() {
    if (!selected || !q) return;
    const hash = (id: string) => answerHash(salt, q.id, id);
    const ok = (await hash(selected)) === q.answerHash;
    for (const o of q.options) {
      if ((await hash(o.id)) === q.answerHash) setCorrectId(o.id);
    }
    setAnswers((a) => [...a, { questionId: q.id, optionId: selected }]);
    setStatus(ok ? "correct" : "wrong");
    if (!ok) {
      setLives((l) => Math.max(0, l - 1));
      navigator.vibrate?.(200);
    }
  }

  function next() {
    if (index + 1 >= questions.length || lives <= 0) {
      onDone(answers, lives);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setStatus("idle");
    setCorrectId(undefined);
  }

  const defeated = lives <= 0;

  return (
    <div className="flex h-dvh flex-col bg-linear-to-b from-[#24475b] to-[#16384a] text-white">
      <header className="shrink-0 space-y-3 px-4 pt-[max(2.25rem,env(safe-area-inset-top))] pb-2">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold tracking-wider uppercase">
            Domanda {index + 1} di {questions.length}
          </span>
          <QuizStatusBar
            secondsLeft={-1}
            lives={lives}
            maxLives={3}
            className="w-auto! [&>div:first-child]:hidden"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="grid size-16 place-items-center rounded-full bg-[#ff6b6b] shadow-soft">
            <Icon icon="lucide:shield" className="size-9" />
          </div>
          <div>
            <p className="text-xs font-bold text-white/70">Sfida finale</p>
            <h1 className="font-title text-2xl">{name}</h1>
          </div>
        </div>
      </header>

      <main className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-3 text-text">
        <section className="rounded-[28px] bg-white px-5 py-5 text-center shadow-soft">
          <h2 className="text-xl font-extrabold leading-snug">{q.question}</h2>
        </section>
        <QuizOptionsList
          options={q.options}
          selectedId={selected}
          status={status}
          correctId={correctId}
          disabled={status !== "idle"}
          onSelect={(id) => status === "idle" && setSelected(id)}
        />
      </main>

      <footer className="shrink-0 px-4 pt-2 pb-6 text-text">
        <Mascot
          variant="occhiali"
          imgClassName="h-16 w-16 object-contain"
          bubbleClassName="text-sm!"
        >
          {status === "correct"
            ? "Colpito! Il guardiano vacilla!"
            : status === "wrong"
              ? defeated
                ? "Vite finite: il guardiano ha vinto questo round…"
                : "Ahia, -1 vita! Non mollare!"
              : "Rispondi bene per superare il guardiano!"}
        </Mascot>
        {status === "idle" ? (
          <Button type="button" disabled={!selected} onClick={() => void confirm()}>
            Conferma
          </Button>
        ) : (
          <Button type="button" onClick={next}>
            {index + 1 >= questions.length || defeated
              ? "Vedi il risultato"
              : "Prossima domanda"}
          </Button>
        )}
      </footer>
    </div>
  );
}
