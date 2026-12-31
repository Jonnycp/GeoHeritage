import nodemailer from "nodemailer";
import { env } from "../config/env.ts";

const transport = env.smtpUrl ? nodemailer.createTransport(env.smtpUrl) : null;

/** Invio email. Senza SMTP configurato il codice viene solo stampato nel log (sviluppo). */
export const MailService = {
  async sendOtp(email: string, code: string) {
    if (!transport) {
      console.info(`[mail:dev] Codice OTP per ${email}: ${code}`);
      return;
    }
    await transport.sendMail({
      from: env.mailFrom,
      to: email,
      subject: `${code} è il tuo codice GeoHeritage`,
      text: `Ciao esploratore!\n\nIl tuo codice di accesso è ${code}. Scade tra 10 minuti.\n\nSe non l'hai richiesto, ignora questa email.`,
    });
  },
};
