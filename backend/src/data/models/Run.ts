import type { RunStatus } from "@geoheritage/types";
import { model, Schema, Types, type InferSchemaType } from "mongoose";

const RUN_STATUSES = ["in_progress", "completed", "abandoned"] as const satisfies readonly RunStatus[];

const LocationSchema = new Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    accuracy: { type: Number, required: true },
    timestamp: { type: Number, required: true },
  },
  { _id: false },
);

const RunSchema = new Schema(
  {
    _id: { type: String, required: true },
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    routeId: { type: Types.ObjectId, ref: "Route", required: true, index: true },
    enteId: { type: Types.ObjectId, ref: "User", index: true },
    status: { type: String, enum: RUN_STATUSES, required: true, default: "in_progress" },
    startedAt: { type: Date, required: true },
    finishedAt: { type: Date },
    reachedStopIds: { type: [String], required: true, default: [] },
    completedStopIds: { type: [String], required: true, default: [] },
    challengeResults: {
      type: [
        new Schema(
          {
            stopId: { type: String, required: true },
            challengeId: { type: String, required: true },
            points: { type: Number, required: true },
            success: { type: Boolean, required: true },
          },
          { _id: false },
        ),
      ],
      required: true,
      default: [],
    },
    starsByStopId: { type: Map, of: Number, required: true, default: {} },
    points: { type: Number, required: true, default: 0 },
    livesLeft: { type: Number, required: true, default: 3 },
    rating: { type: Number },
    flagged: { type: Boolean, required: true, default: false },
    lastEventAt: { type: Date },
    lastLocation: { type: LocationSchema },
  },
  { timestamps: true },
);

export type RunDoc = InferSchemaType<typeof RunSchema>;
export const RunModel = model("Run", RunSchema);

const ProcessedEventSchema = new Schema({
  _id: { type: String, required: true },
  userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
  runId: { type: String },
  kind: { type: String },
  status: { type: String, enum: ["accepted", "rejected"] },
  reason: { type: String },
  pointsAwarded: { type: Number, required: true, default: 0 },
  location: { type: LocationSchema },
  createdAt: { type: Date },
  processedAt: { type: Date, required: true, default: Date.now },
});

ProcessedEventSchema.index({ userId: 1, createdAt: -1 });
export type ProcessedEventDoc = InferSchemaType<typeof ProcessedEventSchema>;
export const ProcessedEventModel = model("ProcessedEvent", ProcessedEventSchema);

const ScoreEntrySchema = new Schema({
  userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
  runId: { type: String },
  enteId: { type: Types.ObjectId, ref: "User" },
  points: { type: Number, required: true },
  createdAt: { type: Date, required: true, default: Date.now, index: true },
});

export type ScoreEntryDoc = InferSchemaType<typeof ScoreEntrySchema>;
export const ScoreEntryModel = model("ScoreEntry", ScoreEntrySchema);

const AuditLogSchema = new Schema({
  userId: { type: Types.ObjectId, ref: "User", index: true },
  eventId: { type: String },
  runId: { type: String },
  rule: { type: String },
  message: { type: String },
  data: { type: Schema.Types.Mixed },
  createdAt: { type: Date, required: true, default: Date.now },
});

export type AuditLogDoc = InferSchemaType<typeof AuditLogSchema>;
export const AuditLogModel = model("AuditLog", AuditLogSchema);
