import { Types } from "mongoose";
import type {
  EnteDashboard,
  EntePlayerRow,
  EnteQrCode,
  EnteQrStats,
  EnteRouteDraft,
  EnteRouteRow,
  EnteLookup,
} from "@geoheritage/types";
import { env } from "../config/env.ts";
import type { RouteDoc } from "../data/models/Route.ts";
import type { UserDoc } from "../data/models/User.ts";
import { QrRepository } from "../data/repositories/QrRepository.ts";
import { RouteRepository } from "../data/repositories/RouteRepository.ts";
import { RunRepository, ScoreRepository } from "../data/repositories/RunRepository.ts";
import { UserRepository } from "../data/repositories/UserRepository.ts";
import { qrCodeFor } from "../utils/crypto.ts";
import { AppError, notFound } from "../utils/errors.ts";
import { RouteService } from "./RouteService.ts";

const DAY = 24 * 3600 * 1000;
const WEEKDAYS = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];
const startOfDay = (offsetDays = 0) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return new Date(d.getTime() - offsetDays * DAY);
};
const pct = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 100) : now ? 100 : 0);

function qrDto(q: { _id: unknown; code: string; label: string; placement?: string | null; scans: number; isPrimary: boolean; createdAt: Date }): EnteQrCode {
  return {
    id: String(q._id),
    code: q.code,
    label: q.label,
    placement: q.placement ?? "",
    scans: q.scans,
    isPrimary: q.isPrimary,
    url: `${env.publicAppUrl}/join/${q.code}`,
    createdAt: q.createdAt.toISOString(),
  };
}

export const EnteService = {
  /** Validazione del QR scansionato dal giocatore (sempre online, lato server). */
  async lookupQr(code: string): Promise<EnteLookup> {
    const qr = await QrRepository.findByCode(code);
    if (!qr) throw new AppError(404, "QR_INVALID", "Questo QR non appartiene a nessun ente.");
    const ente = await UserRepository.findById(qr.enteId);
    if (!ente?.ente || ente.ente.status !== "approved") throw new AppError(404, "QR_INVALID", "Questo QR non appartiene a nessun ente attivo.");
    await QrRepository.recordScan(qr._id, ente._id);
    return { id: String(ente._id), name: ente.ente.name, city: ente.ente.city, avatarSeed: ente.avatarSeed, verified: true, qrCodeId: String(qr._id) };
  },

  /** Alla prima approvazione l'ente riceve il suo codice QR principale. */
  async ensurePrimaryQr(ente: UserDoc) {
    const existing = await QrRepository.byEnte(ente._id);
    if (existing.length) return existing[0]!;
    return QrRepository.create({ enteId: ente._id, code: qrCodeFor(ente.ente?.name ?? ente.nickname), label: "Codice principale", placement: "Banco accoglienza", isPrimary: true });
  },

  async dashboard(ente: UserDoc): Promise<EnteDashboard> {
    const routes = (await RouteRepository.findByEnte(ente._id)) as unknown as RouteDoc[];
    const weekRuns = await RunRepository.byEnteSince(ente._id, startOfDay(13));
    const today = startOfDay(0);
    const yesterday = startOfDay(1);
    const usersIn = (from: Date, to: Date) => new Set(weekRuns.filter((r) => r.startedAt >= from && r.startedAt < to).map((r) => String(r.userId))).size;
    const completedIn = (from: Date, to: Date) => weekRuns.filter((r) => r.status === "completed" && r.finishedAt && r.finishedAt >= from && r.finishedAt < to);
    const thisWeek = completedIn(startOfDay(6), new Date(Date.now() + DAY));
    const lastWeek = completedIn(startOfDay(13), startOfDay(6));
    const avg = (rs: typeof thisWeek) => (rs.length ? Math.round(rs.reduce((n, r) => n + r.points, 0) / rs.length) : 0);
    const ratingSum = routes.reduce((n, r) => n + (r.ratingSum ?? 0), 0);
    const ratingsCount = routes.reduce((n, r) => n + (r.ratingsCount ?? 0), 0);
    const allRuns = await RunRepository.byRoutes(routes.map((r) => r._id));
    const lb = await ScoreRepository.enteLeaderboard(ente._id, startOfDay(6), 4);
    const lbUsers = await UserRepository.findManyByIds(lb.map((r) => r._id));
    return {
      playersToday: usersIn(today, new Date(Date.now() + DAY)),
      playersTodayDelta: pct(usersIn(today, new Date(Date.now() + DAY)), usersIn(yesterday, today)),
      routesCompleted: thisWeek.length,
      routesCompletedDelta: pct(thisWeek.length, lastWeek.length),
      avgPoints: avg(thisWeek),
      avgPointsDelta: pct(avg(thisWeek), avg(lastWeek)),
      rating: ratingsCount ? Math.round((ratingSum / ratingsCount) * 10) / 10 : 0,
      ratingsCount,
      playsLast7Days: Array.from({ length: 7 }, (_, i) => {
        const from = startOfDay(6 - i);
        const to = new Date(from.getTime() + DAY);
        return { day: WEEKDAYS[from.getDay()]!, plays: weekRuns.filter((r) => r.startedAt >= from && r.startedAt < to).length };
      }),
      leaderboard: lb.flatMap((r) => {
        const u = lbUsers.find((x) => String(x._id) === String(r._id));
        return u ? [{ nickname: u.nickname, avatarSeed: u.avatarSeed, points: r.points }] : [];
      }),
      routes: routes.map((r) => this.routeRow(r, allRuns.filter((x) => String(x.routeId) === String(r._id)))),
    };
  },

  routeRow(r: RouteDoc, runs: { status: string }[]): EnteRouteRow {
    return {
      id: String(r._id),
      title: r.title,
      status: r.status as EnteRouteRow["status"],
      plays: r.plays ?? runs.length,
      completionRate: runs.length ? Math.round((runs.filter((x) => x.status === "completed").length / runs.length) * 100) : 0,
      rating: r.ratingsCount ? Math.round((r.ratingSum / r.ratingsCount) * 10) / 10 : null,
      updatedAt: r.updatedAt.toISOString(),
    };
  },

  async routes(ente: UserDoc) {
    const routes = (await RouteRepository.findByEnte(ente._id)) as unknown as RouteDoc[];
    const runs = await RunRepository.byRoutes(routes.map((r) => r._id));
    return routes.map((r) => this.routeRow(r, runs.filter((x) => String(x.routeId) === String(r._id))));
  },

  async ownedRoute(ente: UserDoc, id: string) {
    const r = await RouteRepository.findById(id);
    if (!r || String(r.enteId) !== String(ente._id)) throw notFound("Percorso");
    return r;
  },

  async getRoute(ente: UserDoc, id: string): Promise<EnteRouteDraft> {
    return RouteService.toDraft((await this.ownedRoute(ente, id)) as unknown as RouteDoc);
  },

  async saveRoute(ente: UserDoc, draft: EnteRouteDraft, id?: string): Promise<EnteRouteDraft> {
    const data = RouteService.fromDraft(draft);
    if (!id) {
      const created = await RouteRepository.create({ ...data, enteId: ente._id, answerSalt: RouteService.newSalt(), status: "draft" });
      return RouteService.toDraft(created as unknown as RouteDoc);
    }
    const r = await this.ownedRoute(ente, id);
    r.set(data);
    // Ogni modifica di un percorso pubblicato invalida i pacchetti offline già scaricati.
    if (r.status === "published") {
      // Un percorso già pubblico deve restare giocabile anche dopo la modifica.
      assertComplete(r as unknown as RouteDoc);
      r.version = (r.version ?? 1) + 1;
    }
    await r.save();
    return RouteService.toDraft(r as unknown as RouteDoc);
  },

  async publish(ente: UserDoc, id: string, publish: boolean) {
    const r = await this.ownedRoute(ente, id);
    if (publish) assertComplete(r as unknown as RouteDoc);
    r.status = publish ? "published" : "draft";
    if (publish && !r.publishedAt) r.publishedAt = new Date();
    r.version = (r.version ?? 1) + 1;
    await r.save();
    return RouteService.toDraft(r as unknown as RouteDoc);
  },

  async deleteRoute(ente: UserDoc, id: string) {
    const r = await this.ownedRoute(ente, id);
    if (r.status === "published") throw new AppError(400, "ROUTE_PUBLISHED", "Riporta il percorso in bozza prima di eliminarlo.");
    await RouteRepository.deleteById(r._id);
  },

  async qrCodes(ente: UserDoc) {
    await this.ensurePrimaryQr(ente);
    return (await QrRepository.byEnte(ente._id)).map(qrDto);
  },

  async createQr(ente: UserDoc, label: string, placement: string) {
    const q = await QrRepository.create({ enteId: ente._id, code: qrCodeFor(ente.ente?.name ?? ente.nickname), label, placement, isPrimary: false });
    return qrDto(q);
  },

  async updateQr(ente: UserDoc, id: string, data: { label?: string | undefined; placement?: string | undefined }) {
    const q = await QrRepository.findById(id);
    if (!q || String(q.enteId) !== String(ente._id)) throw notFound("Codice");
    await QrRepository.update(q._id, data);
    return qrDto({ ...q.toObject(), ...data } as Parameters<typeof qrDto>[0]);
  },

  async qrStats(ente: UserDoc): Promise<EnteQrStats> {
    const codes = await QrRepository.byEnte(ente._id);
    const scans = await QrRepository.scansSince(ente._id, startOfDay(6));
    return {
      totalScans: codes.reduce((n, c) => n + c.scans, 0),
      newPlayers: await UserRepository.countByHomeQr(codes.map((c) => c._id)),
      today: scans.filter((s) => s.createdAt >= startOfDay(0)).length,
      last7Days: Array.from({ length: 7 }, (_, i) => {
        const from = startOfDay(6 - i);
        const to = new Date(from.getTime() + DAY);
        return { day: WEEKDAYS[from.getDay()]!, scans: scans.filter((s) => s.createdAt >= from && s.createdAt < to).length };
      }),
    };
  },

  async players(ente: UserDoc): Promise<EntePlayerRow[]> {
    const routes = await RouteRepository.findByEnte(ente._id);
    const runs = await RunRepository.byRoutes(routes.map((r) => r._id));
    const byUser = new Map<string, typeof runs>();
    for (const r of runs) byUser.set(String(r.userId), [...(byUser.get(String(r.userId)) ?? []), r]);
    const users = await UserRepository.findManyByIds([...byUser.keys()].map((id) => new Types.ObjectId(id)));
    return users
      .map((u) => {
        const rs = byUser.get(String(u._id)) ?? [];
        const last = rs.map((r) => r.lastEventAt ?? r.startedAt).sort((a, b) => b.getTime() - a.getTime())[0];
        return {
          id: String(u._id),
          nickname: u.nickname,
          avatarSeed: u.avatarSeed,
          points: rs.reduce((n, r) => n + r.points, 0),
          routesPlayed: new Set(rs.map((r) => String(r.routeId))).size,
          ...(last ? { lastPlayedAt: last.toISOString() } : {}),
          flagged: Boolean(u.flagged) || rs.some((r) => r.flagged),
        };
      })
      .sort((a, b) => b.points - a.points);
  },
};

/** Controlli di completezza prima che un percorso diventi visibile ai giocatori. */
function assertComplete(r: RouteDoc) {
  const fail = (msg: string) => {
    throw new AppError(400, "ROUTE_INCOMPLETE", msg);
  };
  if (r.stops.length < 2) fail("Servono almeno 2 tappe per pubblicare.");
  for (const s of r.stops) {
    const where = `Tappa «${s.name}»`;
    if (!s.story?.text?.trim()) fail(`${where}: manca la storia.`);
    if (!s.challenges.length) fail(`${where}: aggiungi almeno una sfida.`);
    if (!s.card?.title?.trim()) fail(`${where}: dai un titolo alla carta.`);
    for (const c of s.challenges as unknown as Array<Record<string, unknown>>) {
      const opts = (c.options ?? c.items ?? []) as { id: string; label: string }[];
      if (c.type === "quiz") {
        if (String(c.question ?? "").trim().length < 3) fail(`${where}: scrivi la domanda del quiz.`);
        if (opts.filter((o) => o.label.trim()).length < 2) fail(`${where}: il quiz ha bisogno di almeno 2 risposte.`);
        if (!opts.some((o) => o.id === c.correctOptionId && o.label.trim())) fail(`${where}: indica la risposta corretta del quiz.`);
      }
      if (c.type === "chronology" && opts.filter((o) => o.label.trim()).length < 3) fail(`${where}: la sfida cronologica vuole almeno 3 elementi.`);
      if (c.type === "detail" && !String(c.referenceImageUrl ?? "")) fail(`${where}: carica la foto del dettaglio da trovare.`);
      if ((c.type === "detail" || c.type === "photo") && String(c.instruction ?? "").trim().length < 3) fail(`${where}: scrivi l'istruzione della sfida foto.`);
    }
  }
  const f = r.finale;
  if (f && (f.type === "boss" || f.type === "chest_boss")) {
    const qs = f.bossQuestions ?? [];
    if (!qs.length) fail("Sfida finale: aggiungi almeno una domanda del guardiano.");
    for (const q of qs) {
      if (String(q.question ?? "").trim().length < 3 || q.options.filter((o) => o.label?.trim()).length < 2 || !q.options.some((o) => o.id === q.correctOptionId))
        fail("Sfida finale: completa domande, risposte e risposta corretta del guardiano.");
    }
  }
}
