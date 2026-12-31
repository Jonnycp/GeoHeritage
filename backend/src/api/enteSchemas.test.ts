import assert from "node:assert/strict";
import test from "node:test";
import { AppError } from "../utils/errors.ts";
import { parseEnteRouteDraft, parsePublishRequest } from "./enteSchemas.ts";

function validDraft() {
  return {
    title: "Percorso storico",
    description: "",
    area: "Centro",
    difficulty: "facile",
    durationMinutes: 45,
    stops: [
      {
        order: 0,
        name: "Piazza",
        shortName: "Piazza",
        lat: 41.1,
        lng: 16.8,
        color: "primary",
        landmarkType: "square",
        story: { title: "", text: "" },
        challenges: [
          {
            id: "challenge-1",
            type: "quiz",
            points: 50,
            question: "Quale risposta è corretta?",
            options: [
              { id: "a", label: "A" },
              { id: "b", label: "B" },
            ],
            correctOptionId: "a",
            timeLimitSeconds: 30,
            answerHash: "client-controlled-hash",
          },
        ],
        card: { title: "La piazza" },
        arrivalPoints: 30,
      },
    ],
    finale: { type: "chest", points: 100 },
  };
}

test("route draft validation discards client-supplied answer hashes", () => {
  const draft = parseEnteRouteDraft(validDraft());
  const challenge = draft.stops[0]?.challenges[0];

  assert.ok(challenge);
  assert.equal("answerHash" in challenge, false);
});

test("route draft validation rejects a correct answer not present in the options", () => {
  const draft = validDraft();
  draft.stops[0]!.challenges[0] = {
    ...draft.stops[0]!.challenges[0]!,
    correctOptionId: "missing",
  };

  assert.throws(
    () => parseEnteRouteDraft(draft),
    (error: unknown) => error instanceof AppError && error.code === "VALIDATION_ERROR",
  );
});

test("publish request requires an explicit boolean", () => {
  assert.deepEqual(parsePublishRequest({ publish: false }), { publish: false });
  assert.throws(
    () => parsePublishRequest({ publish: "true" }),
    (error: unknown) => error instanceof AppError && error.code === "VALIDATION_ERROR",
  );
});
