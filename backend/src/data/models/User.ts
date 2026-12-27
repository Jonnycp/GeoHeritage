import type { EnteStatus, UserRole } from "@geoheritage/types";
import { model, Schema, Types, type InferSchemaType } from "mongoose";

const USER_ROLES = ["player", "ente", "admin"] as const satisfies readonly UserRole[];
const ENTE_STATUSES = ["pending", "approved", "rejected"] as const satisfies readonly EnteStatus[];

const EnteSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    vatNumber: { type: String, required: true, trim: true },
    phone: { type: String },
    website: { type: String },
    status: { type: String, enum: ENTE_STATUSES, required: true, default: "pending" },
    rejectionReason: { type: String },
    reviewedAt: { type: Date },
  },
  { _id: false },
);

const BadgeSchema = new Schema(
  {
    id: { type: String, required: true },
    unlockedAt: { type: Date, required: true },
  },
  { _id: false },
);

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    nickname: { type: String, required: true, trim: true },
    nicknameLower: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: USER_ROLES, required: true, default: "player", index: true },
    avatarSeed: { type: String, required: true },
    xp: { type: Number, required: true, default: 0 },
    totalPoints: { type: Number, required: true, default: 0 },
    homeEnteId: { type: Types.ObjectId, ref: "User" },
    homeQrCodeId: { type: Types.ObjectId, ref: "QrCode" },
    ente: { type: EnteSchema },
    friends: { type: [{ type: Types.ObjectId, ref: "User" }], required: true, default: [] },
    badges: { type: [BadgeSchema], required: true, default: [] },
    activeDays: { type: [String], required: true, default: [] },
    violations: { type: Number, required: true, default: 0 },
    flagged: { type: Boolean, required: true, default: false },
    lastActiveAt: { type: Date },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: Types.ObjectId };
export const UserModel = model("User", UserSchema);
