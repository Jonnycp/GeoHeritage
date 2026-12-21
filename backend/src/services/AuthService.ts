import jwt from "jsonwebtoken";
import type { Types } from "mongoose";
import type { AuthSession } from "@geoheritage/types";
import { env } from "../config/env.ts";
import { OtpRepository, SessionRepository } from "../data/repositories/AuthRepository.ts";
import { UserRepository } from "../data/repositories/UserRepository.ts";
import { QrRepository } from "../data/repositories/QrRepository.ts";
import type { UserDoc } from "../data/models/User.ts";
import { otpCode, randomToken, sha256 } from "../utils/crypto.ts";
import { AppError, badRequest } from "../utils/errors.ts";
import { MailService } from "./MailService.ts";
import { ProfileService } from "./ProfileService.ts";

const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

export interface TokenClaims {
  sub: string;
  sid: string;
  role: string;
}

export type PlayerSignup = { nickname: string; enteCode: string };
export type EnteSignup = {
  name: string;
  city: string;
  address: string;
  vatNumber: string;
  phone?: string | undefined;
  website?: string | undefined;
};

export const AuthService = {
  /** Passo 1: genera e invia un codice OTP a 6 cifre. */
  async requestOtp(email: string) {
    const code = otpCode();
    await OtpRepository.replace(email.toLowerCase(), sha256(code), new Date(Date.now() + OTP_TTL_MS));
    await MailService.sendOtp(email, code);
  },

  /** Controlla in anticipo i dati della registrazione, prima di spedire il codice. */
  async precheckSignup(email: string, nickname?: string) {
    if (await UserRepository.findByEmail(email))
      throw new AppError(409, "EMAIL_TAKEN", "Esiste già un account con questa email: accedi con «Ho già un account».");
    if (nickname && (await UserRepository.findByNickname(nickname)))
      throw new AppError(409, "NICKNAME_TAKEN", "Questo nickname è già preso, prova con un altro.");
  },

  /**
   * Passo 2: verifica il codice. Se l'utente non esiste e sono presenti i dati di
   * registrazione (giocatore o ente) crea l'account, altrimenti effettua il login.
   */
  async verifyOtp(
    email: string,
    code: string,
    opts: { player?: PlayerSignup; ente?: EnteSignup; userAgent?: string } = {},
  ): Promise<AuthSession> {
    const normalized = email.toLowerCase();
    const otp = await OtpRepository.latest(normalized);
    if (!otp || otp.expiresAt.getTime() < Date.now())
      throw badRequest("OTP_EXPIRED", "Il codice è scaduto: richiedine uno nuovo.");
    if (otp.attempts >= MAX_OTP_ATTEMPTS)
      throw badRequest("OTP_LOCKED", "Troppi tentativi: richiedi un nuovo codice.");
    if (otp.codeHash !== sha256(code)) {
      await OtpRepository.incrementAttempts(otp._id);
      throw badRequest("OTP_INVALID", "Codice non corretto, ricontrolla l'email.");
    }

    let user = await UserRepository.findByEmail(normalized);
    if (!user) {
      if (opts.player) user = await createPlayer(normalized, opts.player);
      else if (opts.ente) user = await createEnte(normalized, opts.ente);
      else throw new AppError(404, "USER_NOT_FOUND", "Nessun account con questa email: scansiona il QR di un ente per registrarti.");
    }
    await OtpRepository.consume(normalized);
    return this.issueSession(user as UserDoc, opts.userAgent);
  },

  async issueSession(user: UserDoc, userAgent?: string): Promise<AuthSession> {
    const syncKey = randomToken(32);
    const session = await SessionRepository.create(user._id, syncKey, userAgent);
    const claims: TokenClaims = { sub: String(user._id), sid: String(session._id), role: user.role };
    // Token di lunga durata: il gioco deve funzionare offline per giorni.
    const token = jwt.sign(claims, env.jwtSecret, { expiresIn: "60d" });
    return { token, syncKey, user: await ProfileService.me(user) };
  },

  verifyToken(token: string): TokenClaims {
    try {
      return jwt.verify(token, env.jwtSecret) as TokenClaims;
    } catch {
      throw new AppError(401, "UNAUTHORIZED", "Sessione scaduta: accedi di nuovo.");
    }
  },

  logout: (sid: string) => SessionRepository.revoke(sid),
};

async function createPlayer(email: string, signup: PlayerSignup) {
  const qr = await QrRepository.findByCode(signup.enteCode);
  if (!qr) throw badRequest("QR_INVALID", "Il codice dell'ente non è valido.");
  const ente = await UserRepository.findById(qr.enteId);
  if (!ente || ente.ente?.status !== "approved") throw badRequest("QR_INVALID", "L'ente non è attivo.");
  if (await UserRepository.findByNickname(signup.nickname))
    throw new AppError(409, "NICKNAME_TAKEN", "Questo nickname è già preso, prova con un altro.");
  return UserRepository.create({
    email,
    nickname: signup.nickname,
    nicknameLower: signup.nickname.toLowerCase(),
    role: "player",
    avatarSeed: signup.nickname,
    homeEnteId: ente._id as Types.ObjectId,
    homeQrCodeId: qr._id,
  });
}

async function createEnte(email: string, data: EnteSignup) {
  const base = data.name.slice(0, 24);
  let nickname = base;
  for (let i = 2; await UserRepository.findByNickname(nickname); i++) nickname = `${base} ${i}`;
  return UserRepository.create({
    email,
    nickname,
    nicknameLower: nickname.toLowerCase(),
    role: "ente",
    avatarSeed: data.name,
    ente: { ...data, status: "pending" },
  });
}
