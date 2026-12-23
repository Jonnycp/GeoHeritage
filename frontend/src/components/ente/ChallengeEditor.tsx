import { Icon } from "@iconify/react";
import type { EnteChallengeDraft } from "@geoheritage/types";
import { Field, inputCls } from "./EnteUi";
import MediaInput from "./MediaInput";
import { CHALLENGE_TYPES } from "./challengeOptions";

const randomId = () => Math.random().toString(36).slice(2, 8);

export default function ChallengeEditor({
  value,
  onChange,
  onRemove,
}: {
  value: EnteChallengeDraft;
  onChange: (challenge: EnteChallengeDraft) => void;
  onRemove: () => void;
}) {
  const meta = CHALLENGE_TYPES.find((item) => item.type === value.type)!;
  const set = (patch: Partial<EnteChallengeDraft>) =>
    onChange({ ...value, ...patch } as EnteChallengeDraft);

  return (
    <div className="rounded-2xl border-2 border-slate-100 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-xl bg-secondary/15 text-secondary-darker">
          <Icon icon={meta.icon} />
        </span>
        <p className="flex-1 font-title text-lg">{meta.label}</p>
        <label className="flex items-center gap-2 text-sm font-bold">
          Punti
          <input
            type="number"
            min={0}
            max={500}
            className={`${inputCls} w-20`}
            value={value.points}
            onChange={(event) => set({ points: Number(event.target.value) })}
          />
        </label>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Rimuovi sfida"
          className="text-[#d94848]"
        >
          <Icon icon="lucide:trash-2" />
        </button>
      </div>
      <div className="flex flex-col gap-3">
        {value.type === "quiz" && (
          <>
            <Field label="Domanda">
              <input
                className={inputCls}
                value={value.question}
                onChange={(event) => set({ question: event.target.value })}
              />
            </Field>
            <p className="text-xs font-bold text-text-darker">
              Risposte (seleziona quella corretta)
            </p>
            {value.options.map((option, index) => (
              <div key={option.id} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${value.options[0]?.id}`}
                  checked={value.correctOptionId === option.id}
                  onChange={() => set({ correctOptionId: option.id })}
                />
                <input
                  className={inputCls}
                  value={option.label}
                  placeholder={`Risposta ${String.fromCharCode(65 + index)}`}
                  onChange={(event) =>
                    set({
                      options: value.options.map((item) =>
                        item.id === option.id
                          ? { ...item, label: event.target.value }
                          : item,
                      ),
                    })
                  }
                />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tempo (secondi)">
                <input
                  type="number"
                  min={5}
                  max={120}
                  className={inputCls}
                  value={value.timeLimitSeconds}
                  onChange={(event) =>
                    set({ timeLimitSeconds: Number(event.target.value) })
                  }
                />
              </Field>
              <Field label="Suggerimento del gabbiano">
                <input
                  className={inputCls}
                  value={value.mascotHint ?? ""}
                  onChange={(event) =>
                    set({ mascotHint: event.target.value || undefined })
                  }
                />
              </Field>
            </div>
            <Field label="Spiegazione dopo l'errore">
              <input
                className={inputCls}
                value={value.explanation?.title ?? ""}
                placeholder="Titolo"
                onChange={(event) =>
                  set({
                    explanation: {
                      title: event.target.value,
                      text: value.explanation?.text ?? "",
                    },
                  })
                }
              />
              <textarea
                className={inputCls}
                rows={2}
                value={value.explanation?.text ?? ""}
                onChange={(event) =>
                  set({
                    explanation: {
                      title: value.explanation?.title ?? "",
                      text: event.target.value,
                    },
                  })
                }
              />
            </Field>
          </>
        )}
        {value.type === "detail" && (
          <>
            <Field label="Istruzione">
              <input
                className={inputCls}
                value={value.instruction}
                onChange={(event) => set({ instruction: event.target.value })}
              />
            </Field>
            <Field label="Foto di riferimento del dettaglio">
              <MediaInput
                value={value.referenceImageUrl}
                onChange={(url) => set({ referenceImageUrl: url ?? "" })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Testo nel mirino">
                <input
                  className={inputCls}
                  value={value.viewfinderHint}
                  onChange={(event) =>
                    set({ viewfinderHint: event.target.value })
                  }
                />
              </Field>
              <Field
                label={`Soglia di somiglianza: ${Math.round(value.similarityThreshold * 100)}%`}
                hint="Più alta = più difficile"
              >
                <input
                  type="range"
                  min={0.3}
                  max={0.95}
                  step={0.05}
                  value={value.similarityThreshold}
                  onChange={(event) =>
                    set({ similarityThreshold: Number(event.target.value) })
                  }
                />
              </Field>
            </div>
          </>
        )}
        {value.type === "chronology" && (
          <>
            <Field label="Istruzione">
              <input
                className={inputCls}
                value={value.instruction}
                onChange={(event) => set({ instruction: event.target.value })}
              />
            </Field>
            <p className="text-xs font-bold text-text-darker">
              Eventi nell'ordine corretto
            </p>
            {value.items.map((item, index) => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="w-5 text-center font-bold text-text-darker">
                  {index + 1}
                </span>
                <input
                  className={inputCls}
                  value={item.label}
                  onChange={(event) =>
                    set({
                      items: value.items.map((entry) =>
                        entry.id === item.id
                          ? { ...entry, label: event.target.value }
                          : entry,
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() =>
                    set({
                      items: value.items.filter(
                        (entry) => entry.id !== item.id,
                      ),
                    })
                  }
                  disabled={value.items.length <= 2}
                  aria-label="Rimuovi evento"
                  className="text-text-darker disabled:opacity-30"
                >
                  <Icon icon="lucide:x" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                set({
                  items: [...value.items, { id: randomId(), label: "" }],
                })
              }
              className="self-start text-sm font-bold text-secondary-darker"
            >
              + Aggiungi evento
            </button>
          </>
        )}
        {value.type === "photo" && (
          <Field label="Istruzione">
            <input
              className={inputCls}
              value={value.instruction}
              onChange={(event) => set({ instruction: event.target.value })}
            />
          </Field>
        )}
      </div>
    </div>
  );
}
