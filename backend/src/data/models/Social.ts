import { model, Schema, Types, type InferSchemaType } from "mongoose";

const FRIEND_REQUEST_STATUSES = ["pending", "accepted", "declined"] as const;

const FriendRequestSchema = new Schema(
  {
    from: { type: Types.ObjectId, ref: "User", required: true, index: true },
    to: { type: Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: FRIEND_REQUEST_STATUSES, required: true, default: "pending" },
  },
  { timestamps: true },
);

FriendRequestSchema.index({ from: 1, to: 1 }, { unique: true });

export type FriendRequestDoc = InferSchemaType<typeof FriendRequestSchema>;
export const FriendRequestModel = model("FriendRequest", FriendRequestSchema);
