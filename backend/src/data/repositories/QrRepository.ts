import { Types } from "mongoose";
import { QrCodeModel, QrScanModel } from "../models/Qr.ts";

export const QrRepository = {
  findByCode: (code: string) => QrCodeModel.findOne({ code: code.toUpperCase() }),
  findById: (id: string) => (Types.ObjectId.isValid(id) ? QrCodeModel.findById(id) : null),
  byEnte: (enteId: Types.ObjectId) => QrCodeModel.find({ enteId }).sort({ isPrimary: -1, createdAt: 1 }),
  create: (data: Record<string, unknown>) => QrCodeModel.create(data),
  update: (id: Types.ObjectId, data: Record<string, unknown>) => QrCodeModel.updateOne({ _id: id }, data),
  recordScan: async (qrCodeId: Types.ObjectId, enteId: Types.ObjectId) => {
    await QrCodeModel.updateOne({ _id: qrCodeId }, { $inc: { scans: 1 } });
    await QrScanModel.create({ qrCodeId, enteId });
  },
  scansSince: (enteId: Types.ObjectId, since: Date) => QrScanModel.find({ enteId, createdAt: { $gte: since } }),
};
