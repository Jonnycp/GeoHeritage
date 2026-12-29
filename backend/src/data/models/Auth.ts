import { Schema, model, Types } from "mongoose";

/** Codici OTP monouso, eliminati automaticamente alla scadenza (indice TTL). */
const OtpSchema = new Schema({
  email: { type: String, required: true, index: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
export const OtpModel = model("Otp", OtpSchema);

/** Sessione: contiene la syncKey per l'HMAC dei pacchetti di sincronizzazione. */
const SessionSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    syncKey: { type: String, required: true },
    userAgent: String,
    revokedAt: Date,
  },
  { timestamps: true },
);
export const SessionModel = model("Session", SessionSchema);
