import type {
  ChallengeAnswer,
  FinaleAnswers,
  GameEvent,
  GameEventPayload,
  OutboxItem,
  RoutePackage,
  RouteRun,
  Stop,
} from "@geoheritage/types";
import type { IndexedDbClient } from "../../data/db/IndexedDbClient";
import { OutboxDAO } from "../../data/sync/OutboxDAO";
import { uuid } from "../../utils/crypto";
import { calculateStars } from "../../utils/gameUtils";
import type { GeolocationTracker } from "../geo/GeolocationTracker";
import type { SyncManager } from "../sync/SyncManager";

export const LIVES_PER_RUN = 3;

/**
 * Controller lato client della partita: 
 * - aggiorna IndexDB locale
 * - accoda la modifica nella Outbox (chiave idempotenza, timestamp, telemetria GPS)
 * Il server ricalcola tutto in modo autoritativo alla sincronizzazione.
 */
export class GameService {
  private readonly db: IndexedDbClient;
  private readonly sync: SyncManager;
  private readonly tracker: GeolocationTracker;
  private listeners = new Set<() => void>();
  private version = 0;

  constructor(db: IndexedDbClient, sync: SyncManager, tracker: GeolocationTracker) {
    this.db = db;
    this.sync = sync;
    this.tracker = tracker;
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getVersion = () => this.version;
  private changed() {
    this.version++;
    for (const l of this.listeners) l();
  }

  async runsForRoute(routeId: string) {
    const runs = await this.db.getAllFromIndex("runs", "byRoute", routeId);
    return runs.sort((a, b) => b.startedAt - a.startedAt);
  }
  async activeRun(routeId: string) {
    return (await this.runsForRoute(routeId)).find((r) => r.status === "in_progress") ?? null;
  }
  async allRuns() {
    return (await this.db.getAll("runs")).sort((a, b) => b.startedAt - a.startedAt);
  }
  getRun(id: string) {
    return this.db.get("runs", id);
  }

  private async save(run: RouteRun) {
    await this.db.put("runs", run);
    this.changed();
  }

  private async enqueue(
    run: RouteRun,
    payload: GameEventPayload,
    ui: OutboxItem["ui"],
    withLocation = true,
  ) {
    const sample = this.tracker.lastSample;
    const event: GameEvent = {
      id: uuid(),
      runId: run.id,
      createdAt: Date.now(),
      ...(withLocation && sample && Date.now() - sample.timestamp < 120_000
        ? { location: sample }
        : {}),
      payload,
    };
    await OutboxDAO.enqueue({ id: event.id, event, ui });
    void this.sync.trigger();
  }

  async startRun(pkg: RoutePackage): Promise<RouteRun> {
    const existing = await this.activeRun(pkg.id);
    if (existing) return existing;
    const run: RouteRun = {
      id: uuid(),
      routeId: pkg.id,
      status: "in_progress",
      startedAt: Date.now(),
      reachedStopIds: [],
      completedStopIds: [],
      challengeResults: [],
      starsByStopId: {},
      points: 0,
      lives: LIVES_PER_RUN,
    };
    await this.save(run);
    await this.enqueue(
      run,
      { kind: "RUN_STARTED", routeId: pkg.id },
      { kind: "route", title: `Partita: ${pkg.title}`, subtitle: "Inizio percorso" },
      false,
    );
    return run;
  }

  /** Prossima tappa da raggiungere (percorso a tappe sequenziali) */
  nextStop(pkg: RoutePackage, run: RouteRun): Stop | null {
    return pkg.stops[run.completedStopIds.length] ?? null;
  }

  async reachStop(run: RouteRun, stop: Stop) {
    if (run.reachedStopIds.includes(stop.id)) return run;
    const next: RouteRun = {
      ...run,
      reachedStopIds: [...run.reachedStopIds, stop.id],
      checkpoint: { stopId: stop.id, challengeIndex: 0 },
    };
    await this.save(next);
    await this.enqueue(
      next,
      { kind: "STOP_REACHED", routeId: run.routeId, stopId: stop.id },
      { kind: "stage", title: `Arrivo: ${stop.shortName}`, subtitle: `Tappa ${stop.order}` },
    );
    return next;
  }

  async completeChallenge(
    run: RouteRun,
    stop: Stop,
    challengeId: string,
    answer: ChallengeAnswer,
    success: boolean,
    points: number,
    elapsedMs: number,
  ) {
    if (run.challengeResults.some((r) => r.challengeId === challengeId && r.stopId === stop.id)) {
      return run;
    }
    const challengeIndex = stop.challenges.findIndex((c) => c.id === challengeId);
    const losesLife = !success && (answer.type === "quiz" || answer.type === "chronology");
    const next: RouteRun = {
      ...run,
      points: run.points + (success ? points : 0),
      lives: losesLife ? Math.max(0, run.lives - 1) : run.lives,
      challengeResults: [
        ...run.challengeResults,
        { stopId: stop.id, challengeId, points: success ? points : 0, success },
      ],
      checkpoint: { stopId: stop.id, challengeIndex: challengeIndex + 1 },
    };
    await this.save(next);
    const labels = {
      quiz: "Quiz lampo",
      detail: `Foto · ${stop.shortName}`,
      chronology: "Cronologia",
      photo: `Foto ricordo · ${stop.shortName}`,
    } as const;
    await this.enqueue(
      next,
      {
        kind: "CHALLENGE_COMPLETED",
        routeId: run.routeId,
        stopId: stop.id,
        challengeId,
        answer,
        elapsedMs: Math.round(elapsedMs),
      },
      {
        kind: answer.type === "quiz" || answer.type === "chronology" ? "quiz" : "photo",
        title: labels[answer.type],
        subtitle: success
          ? `+${points} punti`
          : answer.type === "detail"
            ? "Dettaglio non trovato"
            : "Risposta sbagliata",
      },
    );
    return next;
  }

  async completeStop(run: RouteRun, stop: Stop) {
    if (run.completedStopIds.includes(stop.id)) return run;
    const results = run.challengeResults.filter((r) => r.stopId === stop.id);
    const max = stop.challenges.reduce((n, c) => n + c.points, 0);
    const earned = results.reduce((n, r) => n + r.points, 0);
    const { checkpoint: _c, ...rest } = run;
    const next: RouteRun = {
      ...rest,
      points: run.points + stop.arrivalPoints,
      completedStopIds: [...run.completedStopIds, stop.id],
      starsByStopId: { ...run.starsByStopId, [stop.id]: calculateStars(earned, max) },
    };
    await this.save(next);
    await this.enqueue(
      next,
      { kind: "STOP_COMPLETED", routeId: run.routeId, stopId: stop.id },
      {
        kind: "stage",
        title: `Tappa ${stop.order} completata`,
        subtitle: `+${stop.arrivalPoints} punti`,
      },
    );
    return next;
  }

  async completeFinale(run: RouteRun, answers: FinaleAnswers, points: number) {
    const next: RouteRun = {
      ...run,
      status: "completed",
      finishedAt: Date.now(),
      points: run.points + points,
    };
    await this.save(next);
    await this.enqueue(
      next,
      { kind: "FINALE_COMPLETED", routeId: run.routeId, answers, livesLeft: run.lives },
      { kind: "route", title: "Sfida finale", subtitle: `+${points} punti` },
      false,
    );
    return next;
  }

  async loseLife(run: RouteRun) {
    const next = { ...run, lives: Math.max(0, run.lives - 1) };
    await this.save(next);
    return next;
  }

  async rate(run: RouteRun, rating: number) {
    const next = { ...run, rating };
    await this.save(next);
    await this.enqueue(
      next,
      { kind: "ROUTE_RATED", routeId: run.routeId, rating },
      { kind: "route", title: "Valutazione percorso", subtitle: `${rating} stelle` },
      false,
    );
    return next;
  }

  async abandon(run: RouteRun) {
    const next: RouteRun = { ...run, status: "abandoned" };
    await this.save(next);
    await this.enqueue(
      next,
      { kind: "RUN_ABANDONED", routeId: run.routeId },
      { kind: "route", title: "Partita abbandonata", subtitle: "" },
      false,
    );
  }

  async saveSelfie(run: RouteRun, dataUrl: string) {
    await this.save({ ...run, selfieDataUrl: dataUrl });
  }
}
