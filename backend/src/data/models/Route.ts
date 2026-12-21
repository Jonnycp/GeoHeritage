import { Schema, model, Types, type InferSchemaType } from "mongoose";

const OptionSchema = new Schema({ id: String, label: String }, { _id: false });

/** Sfida in formato di authoring: le soluzioni restano solo sul server. */
const ChallengeSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ["quiz", "detail", "chronology", "photo"], required: true },
    points: { type: Number, default: 50 },
    mascotHint: String,
    question: String,
    options: [OptionSchema],
    correctOptionId: String,
    timeLimitSeconds: Number,
    explanation: { _id: false, title: String, text: String },
    instruction: String,
    viewfinderHint: String,
    referenceImageUrl: String,
    similarityThreshold: Number,
    items: [OptionSchema],
  },
  { _id: false },
);

const StopSchema = new Schema(
  {
    id: { type: String, required: true },
    order: Number,
    name: String,
    shortName: String,
    lat: Number,
    lng: Number,
    color: { type: String, default: "secondary" },
    landmarkType: { type: String, default: "square" },
    imageUrl: String,
    story: {
      _id: false,
      title: String,
      text: String,
      funFact: String,
      audioUrl: String,
      audioDurationSeconds: Number,
    },
    challenges: [ChallengeSchema],
    card: { _id: false, title: String, imageUrl: String, year: String },
    arrivalPoints: { type: Number, default: 30 },
  },
  { _id: false },
);

const RouteSchema = new Schema(
  {
    enteId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    area: { type: String, default: "" },
    imageUrl: String,
    difficulty: { type: String, enum: ["facile", "media", "difficile"], default: "facile" },
    durationMinutes: { type: Number, default: 60 },
    distanceKm: { type: Number, default: 0 },
    badge: String,
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    publishedAt: Date,
    version: { type: Number, default: 1 },
    answerSalt: { type: String, required: true },
    stops: [StopSchema],
    finale: {
      _id: false,
      type: { type: String, enum: ["chest", "boss", "inventory", "chest_boss"], default: "chest" },
      points: { type: Number, default: 100 },
      bossName: String,
      bossQuestions: [
        { _id: false, id: String, question: String, options: [OptionSchema], correctOptionId: String },
      ],
    },
    /** Tutte le tappe come MultiPoint per la ricerca geospaziale ($geoNear, 2dsphere). */
    location: {
      type: { type: String, enum: ["MultiPoint"] },
      coordinates: { type: [[Number]] },
    },
    plays: { type: Number, default: 0 },
    completions: { type: Number, default: 0 },
    ratingSum: { type: Number, default: 0 },
    ratingsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
RouteSchema.index({ location: "2dsphere" });

export type RouteDoc = InferSchemaType<typeof RouteSchema> & { _id: Types.ObjectId; createdAt: Date; updatedAt: Date };
export type StopDoc = RouteDoc["stops"][number];
export type ChallengeDoc = StopDoc["challenges"][number];
export const RouteModel = model("Route", RouteSchema);
