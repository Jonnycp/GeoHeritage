import type { EnteQrCode } from "@geoheritage/types";
import { model, Schema, Types, type InferSchemaType } from "mongoose";

const QrCodeSchema = new Schema(
  {
    enteId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    code: { type: String, required: true, unique: true },
    label: { type: String, required: true, default: "Codice principale" },
    placement: { type: String, required: true, default: "" },
    isPrimary: { type: Boolean, required: true, default: false },
    scans: { type: Number, required: true, default: 0 },
  },
  { timestamps: true },
);

export type QrCodeDoc = InferSchemaType<typeof QrCodeSchema>;
export type QrCodePublicFields = Pick<
  EnteQrCode,
  "code" | "label" | "placement" | "isPrimary" | "scans"
>;
export const QrCodeModel = model("QrCode", QrCodeSchema);

const QrScanSchema = new Schema({
  qrCodeId: { type: Types.ObjectId, ref: "QrCode", required: true, index: true },
  enteId: { type: Types.ObjectId, ref: "User", required: true, index: true },
  createdAt: { type: Date, required: true, default: Date.now },
});

export type QrScanDoc = InferSchemaType<typeof QrScanSchema>;
export const QrScanModel = model("QrScan", QrScanSchema);
