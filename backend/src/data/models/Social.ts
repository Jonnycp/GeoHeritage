import { Schema, model, Types } from "mongoose";

const FriendRequestSchema = new Schema(
  {
    from: { type: Types.ObjectId, ref: "User", required: true, index: true },
    to: { type: Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
  },
  { timestamps: true },
);
export const FriendRequestModel = model("FriendRequest", FriendRequestSchema);
