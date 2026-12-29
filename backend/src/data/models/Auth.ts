import { model, Schema, Types, type InferSchemaType } from "mongoose";

const OtpSchema = new Schema(
  {
    email: { type: String, required: true, index: true, lowercase: true, trim: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

export type OtpDoc = InferSchemaType<typeof OtpSchema>;
export const OtpModel = model("Otp", OtpSchema);

const SessionSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    syncKey: { type: String, required: true },
    userAgent: { type: String },
    revokedAt: { type: Date },
  },
  { timestamps: true },
);

export type SessionDoc = InferSchemaType<typeof SessionSchema>;
export const SessionModel = model("Session", SessionSchema);
