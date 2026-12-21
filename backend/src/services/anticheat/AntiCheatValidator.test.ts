import assert from "node:assert/strict";
import { test } from "node:test";
import type { GameEvent } from "@geoheritage/types";
import { AntiCheatValidator, type AntiCheatContext } from "./AntiCheatValidator.ts";

const STOP = { id: "s1", name: "Tappa", lat: 41.1089, lng: 16.8794 };
const now = Date.now();

function ctx(over: Omit<Partial<AntiCheatContext>, "event"> & { event?: Partial<GameEvent> } = {}): AntiCheatContext {
  const event = {
    id: "e1",
    runId: "r1",
    createdAt: now,
    location: { lat: STOP.lat + 0.00005, lng: STOP.lng, accuracy: 8, timestamp: now },
    payload: { kind: "STOP_REACHED", routeId: "x", stopId: "s1" },
    ...over.event,
  } as GameEvent;
  return { user: {} as never, route: {} as never, stop: STOP as never, previous: null, recentChallenges: 0, now, ...over, event };
}

const v = new AntiCheatValidator();

test("evento plausibile: nessuna violazione", () => {
  assert.equal(v.validate(ctx()), null);
});

test("fuori dalla geofence della tappa", () => {
  const r = v.validate(ctx({ event: { location: { lat: STOP.lat + 0.01, lng: STOP.lng, accuracy: 8, timestamp: now } } }));
  assert.equal(r?.rule, "geofence");
});

test("velocità impossibile tra due eventi (teletrasporto)", () => {
  const previous = { lat: 41.2, lng: 16.8794, accuracy: 8, timestamp: now - 30_000, createdAt: now - 30_000 };
  assert.equal(v.validate(ctx({ previous }))?.rule, "kinematic");
});

test("coordinate identiche al millimetro con la tappa (simulatore)", () => {
  const r = v.validate(ctx({ event: { location: { lat: STOP.lat, lng: STOP.lng, accuracy: 8, timestamp: now } } }));
  assert.equal(r?.rule, "spoof-pattern");
});

test("evento dal futuro", () => {
  const r = v.validate(ctx({ event: { createdAt: now + 60 * 60 * 1000 } }));
  assert.equal(r?.rule, "timestamp");
});

test("risposta al quiz troppo veloce", () => {
  const r = v.validate(
    ctx({
      event: {
        payload: { kind: "CHALLENGE_COMPLETED", routeId: "x", stopId: "s1", challengeId: "c1", elapsedMs: 50, answer: { type: "quiz", optionId: "a" } },
      } as Partial<GameEvent>,
    }),
  );
  assert.equal(r?.rule, "answer-rate");
});
