import { Types } from "mongoose";
import { AuditLogModel, ProcessedEventModel, RunModel, ScoreEntryModel } from "../models/Run.ts";

export const RunRepository = {
  findById: (id: string) => RunModel.findById(id),
  create: (data: Record<string, unknown>) => RunModel.create(data),
  byUser: (userId: Types.ObjectId) => RunModel.find({ userId }).sort({ startedAt: -1 }),
  byUserAndRoute: (userId: Types.ObjectId, routeId: Types.ObjectId) => RunModel.find({ userId, routeId }),
  activeByUsers: (userIds: Types.ObjectId[], since: Date) =>
    RunModel.find({ userId: { $in: userIds }, status: "in_progress", lastEventAt: { $gte: since } }),
  byRoutes: (routeIds: Types.ObjectId[]) => RunModel.find({ routeId: { $in: routeIds } }),
  byEnteSince: (enteId: Types.ObjectId, since: Date) => RunModel.find({ enteId, startedAt: { $gte: since } }),
  countCompletedByUser: (userId: Types.ObjectId) => RunModel.countDocuments({ userId, status: "completed" }),
  /** Quanti giocatori hanno completato ogni tappa (rarità delle carte). */
  stopCompletionCounts: (routeIds: Types.ObjectId[]) =>
    RunModel.aggregate<{ _id: { routeId: Types.ObjectId; stopId: string }; n: number }>([
      { $match: { routeId: { $in: routeIds } } },
      { $unwind: "$completedStopIds" },
      { $group: { _id: { routeId: "$routeId", stopId: "$completedStopIds" }, n: { $addToSet: "$userId" } } },
      { $project: { n: { $size: "$n" } } },
    ]),
  playersOfRoutes: (routeIds: Types.ObjectId[]) =>
    RunModel.aggregate<{ _id: Types.ObjectId; users: number }>([
      { $match: { routeId: { $in: routeIds } } },
      { $group: { _id: "$routeId", users: { $addToSet: "$userId" } } },
      { $project: { users: { $size: "$users" } } },
    ]),
};

export const EventRepository = {
  find: (id: string) => ProcessedEventModel.findById(id),
  record: (data: Record<string, unknown>) => ProcessedEventModel.create(data),
  /** Ultimo evento accettato con posizione, per la verifica cinematica. */
  lastLocated: (userId: Types.ObjectId) =>
    ProcessedEventModel.findOne({ userId, status: "accepted", "location.lat": { $exists: true } }).sort({
      createdAt: -1,
    }),
  countChallengesSince: (userId: Types.ObjectId, since: Date) =>
    ProcessedEventModel.countDocuments({ userId, kind: "CHALLENGE_COMPLETED", createdAt: { $gte: since } }),
};

export const ScoreRepository = {
  add: (userId: Types.ObjectId, points: number, runId: string, enteId?: Types.ObjectId) =>
    ScoreEntryModel.create({ userId, points, runId, enteId }),
  leaderboard: (since: Date | null, userIds: Types.ObjectId[] | null, limit = 50) =>
    ScoreEntryModel.aggregate<{ _id: Types.ObjectId; points: number }>([
      {
        $match: {
          ...(since ? { createdAt: { $gte: since } } : {}),
          ...(userIds ? { userId: { $in: userIds } } : {}),
        },
      },
      { $group: { _id: "$userId", points: { $sum: "$points" } } },
      { $sort: { points: -1 } },
      { $limit: limit },
    ]),
  pointsOf: (userId: Types.ObjectId, since: Date | null) =>
    ScoreEntryModel.aggregate<{ points: number }>([
      { $match: { userId, ...(since ? { createdAt: { $gte: since } } : {}) } },
      { $group: { _id: null, points: { $sum: "$points" } } },
    ]).then((r) => r[0]?.points ?? 0),
  enteLeaderboard: (enteId: Types.ObjectId, since: Date, limit = 4) =>
    ScoreEntryModel.aggregate<{ _id: Types.ObjectId; points: number }>([
      { $match: { enteId, createdAt: { $gte: since } } },
      { $group: { _id: "$userId", points: { $sum: "$points" } } },
      { $sort: { points: -1 } },
      { $limit: limit },
    ]),
};

export const AuditRepository = {
  log: (data: { userId: Types.ObjectId; eventId: string; runId?: string; rule: string; message: string; data?: unknown }) =>
    AuditLogModel.create(data),
  byUser: (userId: Types.ObjectId) => AuditLogModel.find({ userId }).sort({ createdAt: -1 }).limit(50),
};
