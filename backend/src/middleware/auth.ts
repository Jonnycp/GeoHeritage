import type { NextFunction, Request, Response } from "express";
import { AuthService, type TokenClaims } from "../services/AuthService.ts";
import { SessionRepository } from "../data/repositories/AuthRepository.ts";
import { UserRepository } from "../data/repositories/UserRepository.ts";
import { AppError, forbidden } from "../utils/errors.ts";
import type { UserDoc } from "../data/models/User.ts";

declare module "express-serve-static-core" {
  interface Request {
    auth?: TokenClaims & { syncKey: string };
    user?: UserDoc;
  }
}

/** Autenticazione basata su token (JWT Bearer) + sessione revocabile. */
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return next(new AppError(401, "UNAUTHORIZED", "Accesso richiesto."));
  const claims = AuthService.verifyToken(token);
  const session = await SessionRepository.findActive(claims.sid);
  if (!session) return next(new AppError(401, "UNAUTHORIZED", "Sessione non più valida: accedi di nuovo."));
  const user = await UserRepository.findById(claims.sub);
  if (!user) return next(new AppError(401, "UNAUTHORIZED", "Utente non trovato."));
  req.auth = { ...claims, syncKey: session.syncKey };
  req.user = user as unknown as UserDoc;
  next();
}

export const requireRole =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) return next(forbidden());
    next();
  };

/** L'area ente è utilizzabile solo dopo la validazione degli admin. */
export function requireApprovedEnte(req: Request, _res: Response, next: NextFunction) {
  const status = req.user?.ente?.status;
  if (req.user?.role !== "ente") return next(forbidden());
  if (status !== "approved")
    return next(forbidden("ENTE_NOT_APPROVED", "Il tuo ente è in attesa di verifica da parte del team GeoHeritage."));
  next();
}
