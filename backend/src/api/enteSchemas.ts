import type { EnteRouteDraft } from "@geoheritage/types";
import { z } from "zod";
import { badRequest } from "../utils/errors.ts";

const optionSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
});

const quizSchema = z
  .object({
    id: z.string().optional(),
    type: z.literal("quiz"),
    points: z.number().int().nonnegative(),
    question: z.string(),
    options: z.array(optionSchema).min(2),
    correctOptionId: z.string().min(1),
    timeLimitSeconds: z.number().int().positive(),
    explanation: z.object({ title: z.string(), text: z.string() }).optional(),
    mascotHint: z.string().optional(),
  })
  .refine((challenge) => challenge.options.some((option) => option.id === challenge.correctOptionId), {
    message: "La risposta corretta deve corrispondere a una delle opzioni.",
    path: ["correctOptionId"],
  });

const detailSchema = z.object({
  id: z.string().optional(),
  type: z.literal("detail"),
  points: z.number().int().nonnegative(),
  instruction: z.string(),
  viewfinderHint: z.string(),
  referenceImageUrl: z.string(),
  similarityThreshold: z.number().min(0).max(1),
  mascotHint: z.string().optional(),
});

const chronologySchema = z.object({
  id: z.string().optional(),
  type: z.literal("chronology"),
  points: z.number().int().nonnegative(),
  instruction: z.string(),
  items: z.array(optionSchema).min(2),
  mascotHint: z.string().optional(),
});

const photoSchema = z.object({
  id: z.string().optional(),
  type: z.literal("photo"),
  points: z.number().int().nonnegative(),
  instruction: z.string(),
  mascotHint: z.string().optional(),
});

const challengeSchema = z.discriminatedUnion("type", [
  quizSchema,
  detailSchema,
  chronologySchema,
  photoSchema,
]);

const bossQuestionSchema = z
  .object({
    id: z.string().optional(),
    question: z.string(),
    options: z.array(optionSchema).min(2),
    correctOptionId: z.string().min(1),
  })
  .refine((question) => question.options.some((option) => option.id === question.correctOptionId), {
    message: "La risposta corretta deve corrispondere a una delle opzioni.",
    path: ["correctOptionId"],
  });

const stopSchema = z.object({
  id: z.string().optional(),
  order: z.number().int().nonnegative(),
  name: z.string(),
  shortName: z.string(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  color: z.enum(["secondary", "primary", "yellow", "coral", "navy"]),
  landmarkType: z.enum(["square", "arch", "basilica", "cathedral", "castle", "campus"]),
  imageUrl: z.string().optional(),
  story: z.object({
    title: z.string(),
    text: z.string(),
    funFact: z.string().optional(),
    audioUrl: z.string().optional(),
    audioDurationSeconds: z.number().nonnegative().optional(),
  }),
  challenges: z.array(challengeSchema),
  card: z.object({
    title: z.string(),
    imageUrl: z.string().optional(),
    year: z.string().optional(),
  }),
  arrivalPoints: z.number().int().nonnegative(),
});

const routeDraftSchema: z.ZodType<EnteRouteDraft> = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3).max(120),
  description: z.string(),
  area: z.string(),
  imageUrl: z.string().optional(),
  difficulty: z.enum(["facile", "media", "difficile"]),
  durationMinutes: z.number().int().positive(),
  status: z.enum(["draft", "published"]).optional(),
  stops: z.array(stopSchema),
  finale: z.object({
    type: z.enum(["chest", "boss", "inventory", "chest_boss"]),
    points: z.number().int().nonnegative(),
    bossName: z.string().optional(),
    bossQuestions: z.array(bossQuestionSchema).optional(),
  }),
  updatedAt: z.string().optional(),
});

export function parseEnteRouteDraft(input: unknown): EnteRouteDraft {
  const result = routeDraftSchema.safeParse(input);
  if (!result.success) {
    throw badRequest("VALIDATION_ERROR", "Dati del percorso non validi.", result.error.issues);
  }
  return result.data;
}

export function parsePublishRequest(input: unknown): { publish: boolean } {
  const result = z.object({ publish: z.boolean() }).safeParse(input);
  if (!result.success) {
    throw badRequest("VALIDATION_ERROR", "Stato di pubblicazione non valido.", result.error.issues);
  }
  return result.data;
}
