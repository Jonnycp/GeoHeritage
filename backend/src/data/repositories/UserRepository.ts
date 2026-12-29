import { Types } from "mongoose";
import { UserModel } from "../models/User.ts";

/** DAO degli utenti: unico punto di accesso alla collezione users. */
export const UserRepository = {
  findById: (id: string | Types.ObjectId) => UserModel.findById(id),
  findByEmail: (email: string) => UserModel.findOne({ email: email.toLowerCase() }),
  findByNickname: (nickname: string) => UserModel.findOne({ nicknameLower: nickname.toLowerCase() }),
  findManyByIds: (ids: (string | Types.ObjectId)[]) => UserModel.find({ _id: { $in: ids } }),
  create: (data: Record<string, unknown>) => UserModel.create(data),
  addPoints: (id: Types.ObjectId, points: number) =>
    UserModel.updateOne({ _id: id }, { $inc: { totalPoints: points, xp: points } }),
  touchActivity: (id: Types.ObjectId, day: string) =>
    UserModel.updateOne({ _id: id }, { $addToSet: { activeDays: day }, $set: { lastActiveAt: new Date() } }),
  addBadge: (id: Types.ObjectId, badgeId: string) =>
    UserModel.updateOne(
      { _id: id, "badges.id": { $ne: badgeId } },
      { $push: { badges: { id: badgeId, unlockedAt: new Date() } } },
    ),
  registerViolation: (id: Types.ObjectId, flagAfter: number) =>
    UserModel.findOneAndUpdate({ _id: id }, { $inc: { violations: 1 } }, { new: true }).then(async (u) => {
      if (u && u.violations >= flagAfter && !u.flagged) await UserModel.updateOne({ _id: id }, { flagged: true });
      return u;
    }),
  addFriendship: (a: Types.ObjectId, b: Types.ObjectId) =>
    Promise.all([
      UserModel.updateOne({ _id: a }, { $addToSet: { friends: b } }),
      UserModel.updateOne({ _id: b }, { $addToSet: { friends: a } }),
    ]),
  enti: (status?: string) =>
    UserModel.find((status ? { role: "ente", "ente.status": status } : { role: "ente" }) as Record<string, unknown>),
  setEnteStatus: (id: Types.ObjectId, status: string, reason?: string) =>
    UserModel.updateOne(
      { _id: id },
      { $set: { "ente.status": status, "ente.rejectionReason": reason, "ente.reviewedAt": new Date() } },
    ),
  countByHomeQr: (qrCodeIds: Types.ObjectId[]) => UserModel.countDocuments({ homeQrCodeId: { $in: qrCodeIds } }),
  countByHomeQrEach: (qrCodeIds: Types.ObjectId[]) =>
    UserModel.aggregate<{ _id: Types.ObjectId; n: number }>([
      { $match: { homeQrCodeId: { $in: qrCodeIds } } },
      { $group: { _id: "$homeQrCodeId", n: { $sum: 1 } } },
    ]),
};
