import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import MapGL, { Layer, Marker, Source } from "react-map-gl/maplibre";
import { Icon } from "@iconify/react";
import type { EnteRouteDraft, EnteStopDraft, LandmarkType, StopColor } from "@geoheritage/types";
import ChallengeEditor from "../../components/ente/ChallengeEditor";
import { CHALLENGE_TYPES, newChallenge } from "../../components/ente/challengeOptions";
import { Card, Field, inputCls, SmallButton } from "../../components/ente/EnteUi";
import MediaInput from "../../components/ente/MediaInput";
import { MAP_STYLE_URL } from "../../components/map/mapStyle";
import { errorMessage } from "../../components/ui/errorMessage";
import { enteRepository } from "../../composition";

const COLORS: StopColor[] = ["secondary", "primary", "yellow", "coral", "navy"];
const COLOR_HEX: Record<StopColor, string> = { secondary: "#22b8a5", primary: "#ff8a3d", yellow: "#f9c835", coral: "#ff6b6b", navy: "#16384a" };
const LANDMARKS: { v: LandmarkType; l: string }[] = [
  { v: "square", l: "Piazza" },
  { v: "arch", l: "Arco" },
  { v: "basilica", l: "Basilica" },
  { v: "cathedral", l: "Cattedrale" },
  { v: "castle", l: "Castello" },
  { v: "campus", l: "Edificio storico" },
];
const FINALES: { v: EnteRouteDraft["finale"]["type"]; l: string; d: string }[] = [
  { v: "chest", l: "Forziere con puzzle", d: "Riordinare le carte raccolte per data" },
  { v: "boss", l: "Quiz del boss", d: "Domande finali con le vite" },
  { v: "inventory", l: "Inventario a tappe", d: "Forziere con le carte di ogni tappa" },
  { v: "chest_boss", l: "Puzzle + boss", d: "Forziere e poi il guardiano" },
];

const emptyDraft = (): EnteRouteDraft => ({ title: "", description: "", area: "", difficulty: "facile", durationMinutes: 60, stops: [], finale: { type: "chest", points: 150, bossName: "", bossQuestions: [] } });

function newStop(order: number, lat: number, lng: number): EnteStopDraft {
  return {
    order,
    name: `Tappa ${order}`,
    shortName: `Tappa ${order}`,
    lat,
    lng,
    color: COLORS[(order - 1) % COLORS.length],
    landmarkType: "square",
    story: { title: "", text: "" },
    challenges: [newChallenge("quiz")],
    card: { title: "", year: "" },
    arrivalPoints: 30,
  };
}

/** Figma E2 - Editor del percorso: dati, tappe sulla mappa, sfide e finale. */
export default function EnteRouteEditor() {
  const { id } = useParams();
  const isNew = !id || id === "nuovo";
  const navigate = useNavigate();
  const [draft, setDraft] = useState<EnteRouteDraft | null>(isNew ? emptyDraft() : null);
  const [tab, setTab] = useState<"info" | "stops" | "finale">("info");
  const [sel, setSel] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isNew) return;
    enteRepository.route(id!).then(setDraft, (e: unknown) => setError(errorMessage(e)));
  }, [id, isNew]);

  const line = useMemo(() => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: (draft?.stops ?? []).map((s) => [s.lng, s.lat]) } }), [draft?.stops]);
  if (!draft) {
    return error ? (
      <p role="alert" className="font-bold text-red-500">{error}</p>
    ) : (
      <p role="status" className="font-bold text-text-darker">Caricamento percorso…</p>
    );
  }

  const stop = draft.stops[sel] as EnteStopDraft | undefined;
  const set = (patch: Partial<EnteRouteDraft>) => setDraft({ ...draft, ...patch });
  const setStop = (patch: Partial<EnteStopDraft>) => set({ stops: draft.stops.map((s, i) => (i === sel ? { ...s, ...patch } : s)) });
  const renumber = (stops: EnteStopDraft[]) => stops.map((s, i) => ({ ...s, order: i + 1 }));

  function addStop(lat?: number, lng?: number) {
    const last = draft!.stops.at(-1);
    const s = newStop(draft!.stops.length + 1, lat ?? (last ? last.lat + 0.001 : 41.1285), lng ?? (last ? last.lng + 0.001 : 16.8719));
    set({ stops: [...draft!.stops, s] });
    setSel(draft!.stops.length);
    setTab("stops");
  }

  function move(i: number, d: -1 | 1) {
    const arr = [...draft!.stops];
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    set({ stops: renumber(arr) });
    setSel(j);
  }

  async function save() {
    if (draft!.title.trim().length < 3) {
      setError("Dai al percorso un titolo di almeno 3 lettere.");
      setTab("info");
      return null;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = isNew ? await enteRepository.createRoute(draft!) : await enteRepository.saveRoute(id!, draft!);
      setDraft(saved);
      setNotice("Bozza salvata");
      if (isNew && saved.id) navigate(`/ente/percorsi/${saved.id}`, { replace: true });
      return saved;
    } catch (e) {
      setError(errorMessage(e));
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function publish(p: boolean) {
    const saved = await save();
    if (!saved?.id) return;
    try {
      setDraft(await enteRepository.publish(saved.id, p));
      setNotice(p ? "Percorso pubblicato" : "Percorso ritirato");
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function remove() {
    if (isNew || !window.confirm("Eliminare definitivamente questo percorso?")) return;
    setSaving(true);
    setError(null);
    try {
      await enteRepository.deleteRoute(id!);
      navigate("/ente/percorsi", { replace: true });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  const center = stop ?? draft.stops[0];
  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center gap-3">
        <button onClick={() => navigate("/ente/percorsi")} aria-label="Indietro" className="grid size-10 place-items-center rounded-full bg-white shadow-soft">
          <Icon icon="lucide:chevron-left" />
        </button>
        <h1 className="flex-1 truncate font-title text-3xl">{draft.title || "Nuovo percorso"}</h1>
        <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${draft.status === "published" ? "bg-[#e1f7e4] text-[#248a4d]" : "bg-alert text-[#a57b00]"}`}>
          {draft.status === "published" ? "Pubblicato" : "Bozza"}
        </span>
        {!isNew && (
          <SmallButton variant="danger" onClick={() => void remove()}>
            <Icon icon="lucide:trash-2" />
          </SmallButton>
        )}
        <SmallButton variant="secondary" disabled={saving} onClick={() => void save()}>
          {saving ? "Salvo…" : "Salva bozza"}
        </SmallButton>
        <SmallButton disabled={saving} onClick={() => void publish(draft.status !== "published")}>
          {draft.status === "published" ? "Ritira" : "Pubblica"}
        </SmallButton>
      </header>
      {notice && <p role="status" className="rounded-2xl bg-[#e1f7e4] p-3 text-sm font-bold text-[#248a4d]">{notice}</p>}
      {error && <p className="rounded-2xl bg-[#feeceb] p-3 text-sm font-bold text-[#b42318]">{error}</p>}

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4">
        <div className="flex flex-col gap-4">
          <div className="flex rounded-full bg-white p-1 shadow-soft">
            {(
              [
                ["info", "Percorso"],
                ["stops", `Tappe (${draft.stops.length})`],
                ["finale", "Sfida finale"],
              ] as const
            ).map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} className={`flex-1 rounded-full py-2 font-title font-semibold ${tab === k ? "bg-secondary text-white" : "text-text-darker"}`}>
                {l}
              </button>
            ))}
          </div>

          {tab === "info" && (
            <Card className="flex flex-col gap-3">
              <Field label="Titolo">
                <input className={inputCls} value={draft.title} onChange={(e) => set({ title: e.target.value })} />
              </Field>
              <Field label="Descrizione">
                <textarea className={inputCls} rows={4} value={draft.description} onChange={(e) => set({ description: e.target.value })} />
              </Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Zona">
                  <input className={inputCls} value={draft.area} onChange={(e) => set({ area: e.target.value })} placeholder="Bari Vecchia" />
                </Field>
                <Field label="Difficoltà">
                  <select className={inputCls} value={draft.difficulty} onChange={(e) => set({ difficulty: e.target.value as EnteRouteDraft["difficulty"] })}>
                    <option value="facile">Facile</option>
                    <option value="media">Media</option>
                    <option value="difficile">Difficile</option>
                  </select>
                </Field>
                <Field label="Durata (min)">
                  <input type="number" min={10} max={600} className={inputCls} value={draft.durationMinutes} onChange={(e) => set({ durationMinutes: Number(e.target.value) })} />
                </Field>
              </div>
              <Field label="Immagine di copertina">
                <MediaInput value={draft.imageUrl} onChange={(u) => set({ imageUrl: u })} />
              </Field>
            </Card>
          )}

          {tab === "stops" && (
            <>
              <Card className="flex flex-col gap-2">
                {draft.stops.map((s, i) => (
                  <div key={i} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${i === sel ? "bg-secondary/10" : ""}`}>
                    <button onClick={() => setSel(i)} className="flex flex-1 items-center gap-3 text-left">
                      <span className="grid size-8 place-items-center rounded-full font-title font-bold text-white" style={{ background: COLOR_HEX[s.color] }}>
                        {s.order}
                      </span>
                      <span className="font-bold">{s.name}</span>
                      <span className="text-xs text-text-darker">{s.challenges.length} sfide</span>
                    </button>
                    <button onClick={() => move(i, -1)} aria-label="Su" disabled={i === 0} className="disabled:opacity-30">
                      <Icon icon="lucide:arrow-up" />
                    </button>
                    <button onClick={() => move(i, 1)} aria-label="Giù" disabled={i === draft.stops.length - 1} className="disabled:opacity-30">
                      <Icon icon="lucide:arrow-down" />
                    </button>
                    <button
                      onClick={() => {
                        set({ stops: renumber(draft.stops.filter((_, j) => j !== i)) });
                        setSel(Math.max(0, i - 1));
                      }}
                      aria-label="Elimina tappa"
                      className="text-[#d94848]"
                    >
                      <Icon icon="lucide:trash-2" />
                    </button>
                  </div>
                ))}
                <SmallButton variant="secondary" onClick={() => addStop()}>
                  <Icon icon="lucide:plus" /> Aggiungi tappa (o clicca sulla mappa)
                </SmallButton>
              </Card>

              {stop && (
                <Card className="flex flex-col gap-3">
                  <h2 className="font-title text-xl">Tappa {stop.order}</h2>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Nome">
                      <input className={inputCls} value={stop.name} onChange={(e) => setStop({ name: e.target.value })} />
                    </Field>
                    <Field label="Nome breve (mappa)">
                      <input className={inputCls} maxLength={20} value={stop.shortName} onChange={(e) => setStop({ shortName: e.target.value })} />
                    </Field>
                    <Field label="Monumento (illustrazione)">
                      <select className={inputCls} value={stop.landmarkType} onChange={(e) => setStop({ landmarkType: e.target.value as LandmarkType })}>
                        {LANDMARKS.map((l) => (
                          <option key={l.v} value={l.v}>
                            {l.l}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Colore">
                      <div className="flex gap-2">
                        {COLORS.map((c) => (
                          <button key={c} onClick={() => setStop({ color: c })} aria-label={c} className={`size-8 rounded-full ${stop.color === c ? "ring-4 ring-secondary/40" : ""}`} style={{ background: COLOR_HEX[c] }} />
                        ))}
                      </div>
                    </Field>
                  </div>
                  <p className="text-xs font-bold text-text-darker">
                    Posizione: {stop.lat.toFixed(5)}, {stop.lng.toFixed(5)} · clicca sulla mappa per spostarla (raggio di arrivo 20 m)
                  </p>
                  <Field label="Foto della tappa">
                    <MediaInput value={stop.imageUrl} onChange={(u) => setStop({ imageUrl: u })} />
                  </Field>
                  <Field label="Titolo della storia">
                    <input className={inputCls} value={stop.story.title} onChange={(e) => setStop({ story: { ...stop.story, title: e.target.value } })} />
                  </Field>
                  <Field label="Storia">
                    <textarea className={inputCls} rows={5} value={stop.story.text} onChange={(e) => setStop({ story: { ...stop.story, text: e.target.value } })} />
                  </Field>
                  <Field label="Lo sapevi? (facoltativo)">
                    <input className={inputCls} value={stop.story.funFact ?? ""} onChange={(e) => setStop({ story: { ...stop.story, funFact: e.target.value || undefined } })} />
                  </Field>
                  <Field label="Audio della storia (facoltativo)">
                    <MediaInput accept="audio/*" value={stop.story.audioUrl} onChange={(u) => setStop({ story: { ...stop.story, audioUrl: u } })} />
                  </Field>
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Carta: titolo">
                      <input className={inputCls} value={stop.card.title} onChange={(e) => setStop({ card: { ...stop.card, title: e.target.value } })} />
                    </Field>
                    <Field label="Carta: anno" hint="Serve per il forziere">
                      <input className={inputCls} value={stop.card.year ?? ""} onChange={(e) => setStop({ card: { ...stop.card, year: e.target.value } })} placeholder="1087" />
                    </Field>
                    <Field label="Punti arrivo">
                      <input type="number" min={0} max={500} className={inputCls} value={stop.arrivalPoints} onChange={(e) => setStop({ arrivalPoints: Number(e.target.value) })} />
                    </Field>
                  </div>
                  <h3 className="mt-2 font-title text-lg">Sfide</h3>
                  {stop.challenges.map((c, i) => (
                    <ChallengeEditor
                      key={i}
                      value={c}
                      onChange={(nc) => setStop({ challenges: stop.challenges.map((x, j) => (j === i ? nc : x)) })}
                      onRemove={() => setStop({ challenges: stop.challenges.filter((_, j) => j !== i) })}
                    />
                  ))}
                  <div className="flex flex-wrap gap-2">
                    {CHALLENGE_TYPES.map((t) => (
                      <SmallButton key={t.type} variant="secondary" onClick={() => setStop({ challenges: [...stop.challenges, newChallenge(t.type)] })}>
                        <Icon icon={t.icon} /> {t.label}
                      </SmallButton>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}

          {tab === "finale" && (
            <Card className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                {FINALES.map((f) => (
                  <button key={f.v} onClick={() => set({ finale: { ...draft.finale, type: f.v } })} className={`rounded-2xl border-2 p-3 text-left ${draft.finale.type === f.v ? "border-secondary bg-secondary/10" : "border-slate-100"}`}>
                    <p className="font-title text-lg">{f.l}</p>
                    <p className="text-xs text-text-darker">{f.d}</p>
                  </button>
                ))}
              </div>
              <Field label="Punti della sfida finale">
                <input type="number" min={0} max={1000} className={`${inputCls} w-32`} value={draft.finale.points} onChange={(e) => set({ finale: { ...draft.finale, points: Number(e.target.value) } })} />
              </Field>
              {(draft.finale.type === "boss" || draft.finale.type === "chest_boss") && (
                <>
                  <Field label="Nome del guardiano">
                    <input className={inputCls} value={draft.finale.bossName ?? ""} onChange={(e) => set({ finale: { ...draft.finale, bossName: e.target.value } })} placeholder="Il Guardiano del Porto" />
                  </Field>
                  {(draft.finale.bossQuestions ?? []).map((q, qi) => {
                    const qs = draft.finale.bossQuestions ?? [];
                    const setQ = (patch: Partial<typeof q>) => set({ finale: { ...draft.finale, bossQuestions: qs.map((x, j) => (j === qi ? { ...x, ...patch } : x)) } });
                    return (
                      <div key={qi} className="rounded-2xl border-2 border-slate-100 p-3">
                        <div className="mb-2 flex items-center gap-2">
                          <input className={inputCls} value={q.question} placeholder={`Domanda ${qi + 1}`} onChange={(e) => setQ({ question: e.target.value })} />
                          <button onClick={() => set({ finale: { ...draft.finale, bossQuestions: qs.filter((_, j) => j !== qi) } })} aria-label="Rimuovi domanda" className="text-[#d94848]">
                            <Icon icon="lucide:trash-2" />
                          </button>
                        </div>
                        {q.options.map((o, oi) => (
                          <div key={o.id} className="mb-1.5 flex items-center gap-2">
                            <input type="radio" name={`boss-${qi}`} checked={q.correctOptionId === o.id} onChange={() => setQ({ correctOptionId: o.id })} />
                            <input className={inputCls} value={o.label} placeholder={`Risposta ${String.fromCharCode(65 + oi)}`} onChange={(e) => setQ({ options: q.options.map((x) => (x.id === o.id ? { ...x, label: e.target.value } : x)) })} />
                          </div>
                        ))}
                      </div>
                    );
                  })}
                  <SmallButton
                    variant="secondary"
                    onClick={() => {
                      const r = () => Math.random().toString(36).slice(2, 8);
                      set({ finale: { ...draft.finale, bossQuestions: [...(draft.finale.bossQuestions ?? []), { question: "", options: [0, 1, 2].map(() => ({ id: r(), label: "" })), correctOptionId: "" }] } });
                    }}
                  >
                    <Icon icon="lucide:plus" /> Aggiungi domanda
                  </SmallButton>
                </>
              )}
            </Card>
          )}
        </div>

        <div className="sticky top-8 h-[calc(100dvh-8rem)] overflow-hidden rounded-3xl shadow-soft">
          <MapGL
            initialViewState={{ longitude: center?.lng ?? 16.8719, latitude: center?.lat ?? 41.1285, zoom: 15 }}
            style={{ width: "100%", height: "100%" }}
            mapStyle={MAP_STYLE_URL}
            cursor="crosshair"
            onClick={(e) => {
              if (stop && tab === "stops") setStop({ lat: e.lngLat.lat, lng: e.lngLat.lng });
              else addStop(e.lngLat.lat, e.lngLat.lng);
            }}
          >
            <Source id="draft-line" type="geojson" data={line}>
              <Layer id="draft-line-layer" type="line" paint={{ "line-color": "#22b8a5", "line-width": 4, "line-dasharray": [0.4, 1.8] }} />
            </Source>
            {draft.stops.map((s, i) => (
              <Marker
                key={i}
                longitude={s.lng}
                latitude={s.lat}
                draggable
                onDragEnd={(e) => set({ stops: draft.stops.map((x, j) => (j === i ? { ...x, lat: e.lngLat.lat, lng: e.lngLat.lng } : x)) })}
                onClick={(e) => {
                  e.originalEvent.stopPropagation();
                  setSel(i);
                  setTab("stops");
                }}
              >
                <span className={`grid size-9 place-items-center rounded-full border-[3px] border-white font-title font-bold text-white shadow-soft ${i === sel ? "scale-125" : ""}`} style={{ background: COLOR_HEX[s.color] }}>
                  {s.order}
                </span>
              </Marker>
            ))}
          </MapGL>
        </div>
      </div>
    </div>
  );
}
