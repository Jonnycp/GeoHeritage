import { Schema, model, Types, type InferSchemaType } from "mongoose";

/** Partita autoritativa di un giocatore su un percorso (id generato dal client). */
const RunSchema = new Schema(
  {
    _id: { type: String, required: true },
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    routeId: { type: Types.ObjectId, ref: "Route", required: true, index: true },
    enteId: { type: Types.ObjectId, ref: "User", index: true },
    status: { type: String, enum: ["in_progress", "completed", "abandoned"], default: "in_progress" },
    startedAt: { type: Date, required: true },
    finishedAt: Date,
    reachedStopIds: [String],
    completedStopIds: [String],
    challengeResults: [
      { _id: false, stopId: String, challengeId: String, points: Number, success: Boolean },
    ],
    starsByStopId: { type: Map, of: Number, default: {} },
    points: { type: Number, default: 0 },
    livesLeft: { type: Number, default: 3 },
    rating: Number,
    flagged: { type: Boolean, default: false },
    lastEventAt: Date,
    lastLocation: { _id: false, lat: Number, lng: Number, accuracy: Number, timestamp: Number },
  },
  { timestamps: true },
);

export type RunDoc = InferSchemaType<typeof RunSchema>;
export const RunModel = model("Run", RunSchema);

/** Registro di idempotenza: ogni evento della Outbox viene processato una sola volta. */
const ProcessedEventSchema = new Schema({
  _id: { type: String, required: true },
  userId: { type: Types.ObjectId, required: true, index: true },
  runId: String,
  kind: String,
  status: { type: String, enum: ["accepted", "rejected"] },
  reason: String,
  pointsAwarded: { type: Number, default: 0 },
  location: { _id: false, lat: Number, lng: Number, accuracy: Number, timestamp: Number },
  createdAt: Date,
  processedAt: { type: Date, default: Date.now },
});
ProcessedEventSchema.index({ userId: 1, createdAt: -1 });
export const ProcessedEventModel = model("ProcessedEvent", ProcessedEventSchema);

/** Registro dei punti, usato per la classifica settimanale. */
const ScoreEntrySchema = new Schema({
  userId: { type: Types.ObjectId, required: true, index: true },
  runId: String,
  enteId: Types.ObjectId,
  points: Number,
  createdAt: { type: Date, default: Date.now, index: true },
});
export const ScoreEntryModel = model("ScoreEntry", ScoreEntrySchema);

/** Audit log dell'Anti-Cheating Validator. */
const AuditLogSchema = new Schema({
  userId: { type: Types.ObjectId, index: true },
  eventId: String,
  runId: String,
  rule: String,
  message: String,
  data: Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now },
});
export const AuditLogModel = model("AuditLog", AuditLogSchema);
