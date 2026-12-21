import { Schema, model, type InferSchemaType, Types } from "mongoose";

const EnteSchema = new Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    vatNumber: { type: String, required: true },
    phone: String,
    website: String,
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectionReason: String,
    reviewedAt: Date,
  },
  { _id: false },
);

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    nickname: { type: String, required: true, trim: true },
    nicknameLower: { type: String, required: true, unique: true },
    role: { type: String, enum: ["player", "ente", "admin"], default: "player", index: true },
    avatarSeed: { type: String, required: true },
    xp: { type: Number, default: 0 },
    totalPoints: { type: Number, default: 0 },
    homeEnteId: { type: Types.ObjectId, ref: "User" },
    homeQrCodeId: { type: Types.ObjectId, ref: "QrCode" },
    ente: EnteSchema,
    friends: [{ type: Types.ObjectId, ref: "User" }],
    badges: [{ _id: false, id: String, unlockedAt: Date }],
    /** Giorni (YYYY-MM-DD) con attività, per la serie attiva. */
    activeDays: [String],
    violations: { type: Number, default: 0 },
    flagged: { type: Boolean, default: false },
    lastActiveAt: Date,
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: Types.ObjectId };
export const UserModel = model("User", UserSchema);
