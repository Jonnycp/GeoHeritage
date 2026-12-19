import { useState } from "react";
import { Icon } from "@iconify/react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Pills from "../../components/ui/Pills";
import Modal from "../../components/ui/Modal";
import EnteHeader from "../../components/ente/EnteHeader";
import EnteMapCanvas from "../../components/ente/EnteMapCanvas";
import {
  CHALLENGE_META,
  DEFAULT_BUILDER_STOPS,
  FINALE_OPTIONS,
  type ChallengeType,
  type EditableStop,
} from "../../data/ente";

const DIFFICULTIES = ["Facile", "Media", "Difficile"];
const CHALLENGE_TYPES = Object.keys(CHALLENGE_META) as ChallengeType[];

export default function EnteRouteBuilder() {
  const [title, setTitle] = useState("Tracce di San Nicola");
  const [description, setDescription] = useState(
    "Un viaggio tra mare e leggenda"
  );
  const [difficulty, setDifficulty] = useState("Facile");
  const [finale, setFinale] = useState("forziere");
  const [stops, setStops] = useState<EditableStop[]>(DEFAULT_BUILDER_STOPS);
  const [selectedStopId, setSelectedStopId] = useState<number | null>(3);
  const [statusLabel, setStatusLabel] = useState("Bozza salvata 2 minuti fa");
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  // Modals
  const [previewOpen, setPreviewOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [pendingCoords, setPendingCoords] = useState<{
    x: number;
    y: number;
    lat: number;
    lng: number;
  } | null>(null);
  const [newStopName, setNewStopName] = useState("");
  const [newStopChallenge, setNewStopChallenge] =
    useState<ChallengeType>("Quiz lampo");
  const [toast, setToast] = useState<string | null>(null);

  const totalMinutes = stops.reduce((sum, s) => sum + s.durationMinutes, 0);

  function markSaved() {
    setStatusLabel("Bozza salvata adesso");
  }

  function openAddStopModal(coords?: {
    x: number;
    y: number;
    lat: number;
    lng: number;
  }) {
    setPendingCoords(
      coords ?? {
        x: Math.min(88, 20 + stops.length * 14),
        y: Math.max(18, 76 - stops.length * 10),
        lat: 41.128 + stops.length * 0.0004,
        lng: 16.869 + stops.length * 0.0004,
      }
    );
    setNewStopName("");
    setNewStopChallenge("Quiz lampo");
    setAddModalOpen(true);
  }

  function handleConfirmAddStop(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newStopName.trim();
    if (!trimmed) return;
    const nextId =
      stops.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    const coords = pendingCoords ?? {
      x: 50,
      y: 50,
      lat: 41.1285,
      lng: 16.8702,
    };
    const nextStop: EditableStop = {
      id: nextId,
      name: trimmed,
      challenge: newStopChallenge,
      lat: coords.lat,
      lng: coords.lng,
      x: coords.x,
      y: coords.y,
      durationMinutes: 15,
    };
    setStops((prev) => [...prev, nextStop]);
    setSelectedStopId(nextId);
    setAddModalOpen(false);
    setPendingCoords(null);
    markSaved();
  }

  function handleRemoveStop(stopId: number) {
    setStops((prev) => prev.filter((s) => s.id !== stopId));
    if (selectedStopId === stopId) setSelectedStopId(null);
    markSaved();
  }

  function handleDrop(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    setStops((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
    markSaved();
  }

  function handlePublish() {
    setStatusLabel("Pubblicato • Visibile ai giocatori");
    setToast(`Percorso "${title}" pubblicato con successo!`);
    setTimeout(() => setToast(null), 3500);
  }

  return (
    <div className="flex flex-col gap-5">
      <EnteHeader
        title={title.trim() || "Nuovo percorso"}
        subtitle={statusLabel}
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPreviewOpen(true)}
              className="w-auto! inline-flex items-center gap-1.5 px-4! py-2! text-sm!"
            >
              <Icon icon="lucide:eye" className="h-4 w-4" />
              Anteprima
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handlePublish}
              className="w-auto! inline-flex items-center gap-1.5 px-5! py-2.5! text-sm!"
            >
              <Icon icon="lucide:flag" className="h-4 w-4" />
              Pubblica
            </Button>
          </>
        }
      />

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-[#b9e6c1] bg-[#e1f7e4] px-4 py-3 text-sm font-bold text-[#248a4d] shadow-soft"
        >
          <Icon icon="lucide:check-circle-2" className="h-5 w-5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Workspace a 3 colonne */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1fr_1.15fr_1.15fr]">
        {/* Colonna 1: Dettagli */}
        <section className="rounded-3xl border border-[#e6f0ee] bg-white p-6 shadow-soft">
          <h2 className="mb-4 font-title text-lg font-bold text-text">
            Dettagli
          </h2>

          <div className="flex flex-col gap-4">
            <Input
              variant="plain"
              id="route-title"
              type="text"
              label="Titolo"
              placeholder="Es. Tracce di San Nicola"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                markSaved();
              }}
            />

            <Input
              variant="plain"
              id="route-description"
              type="text"
              label="Descrizione"
              placeholder="Racconta il percorso in una frase"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                markSaved();
              }}
            />

            <div>
              <span className="mb-2 block text-sm font-bold text-text">
                Difficoltà
              </span>
              <Pills
                options={DIFFICULTIES}
                selected={difficulty}
                onSelect={(opt) => {
                  setDifficulty(opt);
                  markSaved();
                }}
                className="px-0.5 py-1.5"
              />
            </div>

            <div>
              <span className="mb-2 block text-sm font-bold text-text">
                Finale del percorso
              </span>
              <div className="flex flex-col gap-2.5">
                {FINALE_OPTIONS.map((option) => {
                  const isSelected = finale === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setFinale(option.id);
                        markSaved();
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-3 text-left text-sm font-bold transition-all ${
                        isSelected
                          ? "border-2 border-[#2d8a5b] bg-[#effaf3] text-[#1f5d3e]"
                          : "border-[#e2ecea] bg-[#f8fcfb] text-text hover:border-secondary/50"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon icon={option.icon} className="h-4 w-4 shrink-0" />
                        <span>{option.label}</span>
                      </span>
                      {isSelected && (
                        <Icon
                          icon="lucide:check"
                          className="h-4 w-4 text-[#2d8a5b] stroke-[3]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Colonna 2: Tappe */}
        <section className="rounded-3xl border border-[#e6f0ee] bg-white p-6 shadow-soft">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-title text-lg font-bold text-text">Tappe</h2>
            <span className="rounded-full bg-[#e1f5f1] px-3 py-1 text-xs font-extrabold text-secondary-darker">
              {stops.length} {stops.length === 1 ? "tappa" : "tappe"} ·{" "}
              {totalMinutes} min
            </span>
          </div>

          <ul className="flex flex-col gap-2.5">
            {stops.map((stop, idx) => {
              const meta = CHALLENGE_META[stop.challenge];
              const isSelected = stop.id === selectedStopId;

              return (
                <li
                  key={stop.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(idx)}
                  onDragEnd={() => setDragIndex(null)}
                  onClick={() => setSelectedStopId(stop.id)}
                  className={`group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3 py-3 transition-all ${
                    isSelected
                      ? "border-2 border-[#f4cb57] bg-[#fff6d6]"
                      : "border-[#e6f0ee] bg-[#f8fcfb] hover:border-secondary/40"
                  } ${dragIndex === idx ? "opacity-50" : ""}`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      icon="lucide:grip-vertical"
                      className="h-4 w-4 shrink-0 cursor-grab text-text-darker/60"
                    />
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-title text-xs font-bold text-white ${
                        isSelected ? "bg-primary" : "bg-secondary"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-text">
                        {stop.name}
                      </p>
                      <p className="text-xs font-semibold text-text-darker">
                        {stop.challenge}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${meta.badgeBg} ${meta.badgeColor}`}
                      title={stop.challenge}
                    >
                      <Icon icon={meta.icon} className="h-4 w-4" />
                    </span>
                    {stops.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Rimuovi ${stop.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveStop(stop.id);
                        }}
                        className="hidden h-7 w-7 items-center justify-center rounded-full text-text-darker hover:bg-red-50 hover:text-red-500 group-hover:flex"
                      >
                        <Icon icon="lucide:trash-2" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => openAddStopModal()}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-secondary/60 bg-white py-3 text-sm font-extrabold text-secondary-darker transition-colors hover:bg-[#effaf8]"
          >
            <Icon icon="lucide:plus" className="h-4 w-4 stroke-[2.5]" />
            Aggiungi tappa
          </button>
        </section>

        {/* Colonna 3: Mappa interattiva */}
        <EnteMapCanvas
          stops={stops}
          selectedStopId={selectedStopId}
          onSelectStop={setSelectedStopId}
          onAddStopAt={openAddStopModal}
        />
      </div>

      {/* Modal: Aggiungi tappa */}
      <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)}>
        <form onSubmit={handleConfirmAddStop} className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-xl font-bold text-text">
              Nuova tappa
            </h2>
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              aria-label="Chiudi"
              className="rounded-full p-1 text-text-darker hover:bg-[#f2fbf9]"
            >
              <Icon icon="lucide:x" className="h-5 w-5" />
            </button>
          </div>

          <Input
            variant="plain"
            id="new-stop-name"
            type="text"
            label="Nome del luogo"
            placeholder="Es. Piazza del Ferrarese"
            value={newStopName}
            onChange={(e) => setNewStopName(e.target.value)}
          />

          <div>
            <span className="mb-2 block text-sm font-bold text-text">
              Tipo di sfida
            </span>
            <div className="grid grid-cols-2 gap-2">
              {CHALLENGE_TYPES.map((type) => {
                const meta = CHALLENGE_META[type];
                const active = newStopChallenge === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setNewStopChallenge(type)}
                    className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs font-bold transition-all ${
                      active
                        ? "border-2 border-secondary bg-[#e1f5f1] text-secondary-darker"
                        : "border-[#e2ecea] bg-white text-text"
                    }`}
                  >
                    <Icon icon={meta.icon} className="h-4 w-4 shrink-0" />
                    <span className="truncate">{type}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAddModalOpen(false)}
              className="py-2.5! text-sm!"
            >
              Annulla
            </Button>
            <Button
              type="submit"
              disabled={!newStopName.trim()}
              className="py-2.5! text-sm!"
            >
              Aggiungi
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Anteprima percorso */}
      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)}>
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="rounded-full bg-[#e1f5f1] px-2.5 py-0.5 text-xs font-extrabold text-secondary-darker">
                Anteprima giocatore
              </span>
              <h2 className="mt-2 font-title text-2xl font-bold text-text">
                {title || "Senza titolo"}
              </h2>
              <p className="mt-1 text-sm font-semibold text-text-darker">
                {description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              aria-label="Chiudi anteprima"
              className="rounded-full p-1 text-text-darker hover:bg-[#f2fbf9]"
            >
              <Icon icon="lucide:x" className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-[#f2fbf9] px-3 py-1 text-text">
              Difficoltà: {difficulty}
            </span>
            <span className="rounded-full bg-[#f2fbf9] px-3 py-1 text-text">
              {stops.length} tappe · {totalMinutes} min
            </span>
            <span className="rounded-full bg-alert px-3 py-1 text-text">
              Finale:{" "}
              {FINALE_OPTIONS.find((f) => f.id === finale)?.label ?? "—"}
            </span>
          </div>

          <ol className="flex max-h-60 flex-col gap-2 overflow-y-auto pr-1">
            {stops.map((s, idx) => (
              <li
                key={s.id}
                className="flex items-center gap-3 rounded-2xl bg-[#f4faf9] px-3.5 py-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary font-title text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-text">
                    {s.name}
                  </p>
                  <p className="text-xs text-text-darker">{s.challenge}</p>
                </div>
              </li>
            ))}
          </ol>

          <Button
            type="button"
            variant="primary"
            onClick={() => setPreviewOpen(false)}
            className="py-2.5! text-sm!"
          >
            Chiudi anteprima
          </Button>
        </div>
      </Modal>
    </div>
  );
}
