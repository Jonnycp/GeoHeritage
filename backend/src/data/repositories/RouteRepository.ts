import { Types, type PipelineStage } from "mongoose";
import { RouteModel } from "../models/Route.ts";

export const RouteRepository = {
  findById: (id: string) => (Types.ObjectId.isValid(id) ? RouteModel.findById(id) : null),
  findPublishedById: (id: string) =>
    Types.ObjectId.isValid(id) ? RouteModel.findOne({ _id: id, status: "published" }) : null,
  /** Ricerca geospaziale sull'indice 2dsphere delle tappe. */
  findNearby: (lat: number, lng: number, radius: number, extraMatch: Record<string, unknown> = {}) => {
    const pipeline: PipelineStage[] = [
      {
        $geoNear: {
          near: { type: "Point", coordinates: [lng, lat] },
          distanceField: "distanceMeters",
          maxDistance: radius,
          spherical: true,
          query: { status: "published", ...extraMatch },
        },
      },
      { $limit: 50 },
    ];
    return RouteModel.aggregate(pipeline);
  },
  findPublished: (match: Record<string, unknown> = {}) =>
    RouteModel.find({ status: "published", ...match }).sort({ publishedAt: -1 }).limit(50),
  findByEnte: (enteId: Types.ObjectId) => RouteModel.find({ enteId }).sort({ updatedAt: -1 }),
  create: (data: Record<string, unknown>) => RouteModel.create(data),
  incPlays: (id: Types.ObjectId) => RouteModel.updateOne({ _id: id }, { $inc: { plays: 1 } }),
  incCompletions: (id: Types.ObjectId) => RouteModel.updateOne({ _id: id }, { $inc: { completions: 1 } }),
  addRating: (id: Types.ObjectId, rating: number, previous?: number | null) =>
    RouteModel.updateOne(
      { _id: id },
      previous ? { $inc: { ratingSum: rating - previous } } : { $inc: { ratingSum: rating, ratingsCount: 1 } },
    ),
  deleteById: (id: Types.ObjectId) => RouteModel.deleteOne({ _id: id }),
};
