import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** Hash di una risposta: il client lo ricalcola per il feedback offline immediato. */
export const answerHash = (salt: string, challengeId: string, answer: string) =>
  sha256(`${salt}:${challengeId}:${answer}`);

export const randomToken = (bytes = 32) => randomBytes(bytes).toString("base64url");

export const otpCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

export function hmacValid(key: string, payload: string, signature: string) {
  const expected = createHmac("sha256", key).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Codice QR leggibile, es. BARI-VECCHIA-7F3K. */
export function qrCodeFor(name: string) {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/^INFO\s?POINT\s+/, "")
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 18);
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `${slug || "ENTE"}-${suffix}`;
}
