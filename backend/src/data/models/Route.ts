import type {
  ChallengeType,
  EnteRouteDraft,
  FinaleType,
  LandmarkType,
  RouteDifficulty,
  RouteStatus,
  StopColor,
} from "@geoheritage/types";
import { model, Schema, Types, type InferSchemaType } from "mongoose";

const CHALLENGE_TYPES = ["quiz", "detail", "chronology", "photo"] as const satisfies readonly ChallengeType[];
const FINALE_TYPES = ["chest", "boss", "inventory", "chest_boss"] as const satisfies readonly FinaleType[];
const LANDMARK_TYPES = ["square", "arch", "basilica", "cathedral", "castle", "campus"] as const satisfies readonly LandmarkType[];
const ROUTE_DIFFICULTIES = ["facile", "media", "difficile"] as const satisfies readonly RouteDifficulty[];
const ROUTE_STATUSES = ["draft", "published"] as const satisfies readonly RouteStatus[];
const STOP_COLORS = ["secondary", "primary", "yellow", "coral", "navy"] as const satisfies readonly StopColor[];

const OptionSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
  },
  { _id: false },
);

const ChallengeSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: CHALLENGE_TYPES, required: true },
    points: { type: Number, required: true, default: 50 },
    mascotHint: { type: String },
    answerHash: { type: String },
    question: { type: String },
    options: { type: [OptionSchema] },
    correctOptionId: { type: String },
    timeLimitSeconds: { type: Number },
    explanation: {
      _id: false,
      title: { type: String },
      text: { type: String },
    },
    instruction: { type: String },
    viewfinderHint: { type: String },
    referenceImageUrl: { type: String },
    similarityThreshold: { type: Number },
    items: { type: [OptionSchema] },
  },
  { _id: false },
);

const StopSchema = new Schema(
  {
    id: { type: String, required: true },
    order: { type: Number, required: true },
    name: { type: String, required: true },
    shortName: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    color: { type: String, enum: STOP_COLORS, required: true, default: "secondary" },
    landmarkType: { type: String, enum: LANDMARK_TYPES, required: true, default: "square" },
    imageUrl: { type: String },
    story: {
      _id: false,
      title: { type: String, required: true },
      text: { type: String, required: true },
      funFact: { type: String },
      audioUrl: { type: String },
      audioDurationSeconds: { type: Number },
    },
    challenges: { type: [ChallengeSchema], required: true, default: [] },
    card: {
      _id: false,
      title: { type: String, required: true },
      imageUrl: { type: String },
      year: { type: String },
    },
    arrivalPoints: { type: Number, required: true, default: 30 },
  },
  { _id: false },
);

const BossQuestionSchema = new Schema(
  {
    id: { type: String, required: true },
    question: { type: String, required: true },
    options: { type: [OptionSchema], required: true },
    correctOptionId: { type: String, required: true },
    answerHash: { type: String },
  },
  { _id: false },
);

const RouteSchema = new Schema(
  {
    enteId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, default: "" },
    area: { type: String, required: true, default: "" },
    imageUrl: { type: String },
    difficulty: { type: String, enum: ROUTE_DIFFICULTIES, required: true, default: "facile" },
    durationMinutes: { type: Number, required: true, default: 60 },
    distanceKm: { type: Number, required: true, default: 0 },
    badge: { type: String },
    status: { type: String, enum: ROUTE_STATUSES, required: true, default: "draft", index: true },
    publishedAt: { type: Date },
    version: { type: Number, required: true, default: 1 },
    answerSalt: { type: String, required: true },
    stops: { type: [StopSchema], required: true, default: [] },
    finale: {
      _id: false,
      type: { type: String, enum: FINALE_TYPES, required: true, default: "chest" },
      points: { type: Number, required: true, default: 100 },
      bossName: { type: String },
      bossQuestions: { type: [BossQuestionSchema] },
    },
    location: {
      type: { type: String, enum: ["MultiPoint"] },
      coordinates: { type: [[Number]] },
    },
    plays: { type: Number, required: true, default: 0 },
    completions: { type: Number, required: true, default: 0 },
    ratingSum: { type: Number, required: true, default: 0 },
    ratingsCount: { type: Number, required: true, default: 0 },
  },
  { timestamps: true },
);

RouteSchema.index({ location: "2dsphere" });

export type RouteDoc = InferSchemaType<typeof RouteSchema> & { _id: Types.ObjectId };
export type RouteAuthoringFields = Pick<
  EnteRouteDraft,
  "title" | "description" | "area" | "difficulty" | "durationMinutes" | "stops" | "finale"
>;
export type StopDoc = RouteDoc["stops"][number];
export type ChallengeDoc = StopDoc["challenges"][number];
export const RouteModel = model("Route", RouteSchema);
