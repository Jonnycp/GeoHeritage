import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import { badRequest } from "../utils/errors.ts";

/** Sanificazione e validazione degli input con zod (body, query o params). */
export const validate =
  (schema: z.ZodType, where: "body" | "query" | "params" = "body") =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[where]);
    if (!result.success) return next(badRequest("VALIDATION_ERROR", "Dati non validi.", result.error.issues));
    if (where === "body") req.body = result.data;
    else Object.defineProperty(req, where, { value: result.data, writable: true });
    next();
  };

/** Rimuove chiavi con operatori MongoDB ($, .) per prevenire injection. */
export function sanitize(req: Request, _res: Response, next: NextFunction) {
  const clean = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(v)) if (!k.startsWith("$") && !k.includes(".")) out[k] = clean(val);
      return out;
    }
    return v;
  };
  if (req.body) req.body = clean(req.body);
  next();
}
