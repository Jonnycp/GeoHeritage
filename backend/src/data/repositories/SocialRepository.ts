import { Types } from "mongoose";
import { FriendRequestModel } from "../models/Social.ts";

export const SocialRepository = {
  pendingFor: (to: Types.ObjectId) => FriendRequestModel.find({ to, status: "pending" }).sort({ createdAt: -1 }),
  findBetween: (a: Types.ObjectId, b: Types.ObjectId) =>
    FriendRequestModel.findOne({ $or: [{ from: a, to: b }, { from: b, to: a }], status: "pending" }),
  create: (from: Types.ObjectId, to: Types.ObjectId) => FriendRequestModel.create({ from, to }),
  findById: (id: string) => (Types.ObjectId.isValid(id) ? FriendRequestModel.findById(id) : null),
  setStatus: (id: Types.ObjectId, status: "accepted" | "declined") =>
    FriendRequestModel.updateOne({ _id: id }, { status }),
};
