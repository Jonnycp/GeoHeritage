import { OtpModel, SessionModel } from "../models/Auth.ts";
import type { Types } from "mongoose";

export const OtpRepository = {
  replace: async (email: string, codeHash: string, expiresAt: Date) => {
    await OtpModel.deleteMany({ email });
    return OtpModel.create({ email, codeHash, expiresAt });
  },
  latest: (email: string) => OtpModel.findOne({ email }).sort({ expiresAt: -1 }),
  incrementAttempts: (id: Types.ObjectId) => OtpModel.updateOne({ _id: id }, { $inc: { attempts: 1 } }),
  consume: (email: string) => OtpModel.deleteMany({ email }),
};

export const SessionRepository = {
  create: (userId: Types.ObjectId, syncKey: string, userAgent?: string) =>
    SessionModel.create({ userId, syncKey, userAgent }),
  findActive: (id: string) => SessionModel.findOne({ _id: id, revokedAt: { $exists: false } }),
  revoke: (id: string) => SessionModel.updateOne({ _id: id }, { revokedAt: new Date() }),
};
