const hex = (buf: ArrayBuffer) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const enc = new TextEncoder();

export async function sha256Hex(text: string) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

/** Hash di una risposta, identico a quello calcolato dal server. */
export const answerHash = (salt: string, challengeId: string, answer: string) =>
  sha256Hex(`${salt}:${challengeId}:${answer}`);

/** HMAC-SHA256 per l'integrità del payload di sincronizzazione. */
export async function hmacHex(key: string, payload: string) {
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(payload)));
}

export const uuid = () => crypto.randomUUID();
