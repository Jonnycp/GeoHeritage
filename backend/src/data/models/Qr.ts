import { Schema, model, Types } from "mongoose";

const QrCodeSchema = new Schema(
  {
    enteId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    code: { type: String, required: true, unique: true },
    label: { type: String, default: "Codice principale" },
    placement: { type: String, default: "" },
    isPrimary: { type: Boolean, default: false },
    scans: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const QrCodeModel = model("QrCode", QrCodeSchema);

const QrScanSchema = new Schema({
  qrCodeId: { type: Types.ObjectId, index: true },
  enteId: { type: Types.ObjectId, index: true },
  createdAt: { type: Date, default: Date.now },
});
export const QrScanModel = model("QrScan", QrScanSchema);
