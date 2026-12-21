/**
 * Validazione degli enti da parte degli admin (decisione del 18/12: niente pannello, solo script).
 *
 *   npm run ente -w backend -- list [pending|approved|rejected]
 *   npm run ente -w backend -- approve <email>
 *   npm run ente -w backend -- reject <email> "motivo"
 */
import { env } from "../config/env.ts";
import { connectDb, disconnectDb } from "../data/db.ts";
import { UserRepository } from "../data/repositories/UserRepository.ts";
import { EnteService } from "../services/EnteService.ts";
import type { UserDoc } from "../data/models/User.ts";

const [cmd, arg, reason] = process.argv.slice(2);
await connectDb(env.mongoUri);
try {
  if (cmd === "list") {
    const enti = await UserRepository.enti(arg);
    if (!enti.length) console.log("Nessun ente trovato.");
    for (const e of enti)
      console.log(
        `[${e.ente?.status}] ${e.ente?.name} — ${e.email}\n    ${e.ente?.address}, ${e.ente?.city} · P.IVA/CF ${e.ente?.vatNumber}` +
          `${e.ente?.phone ? ` · tel ${e.ente.phone}` : ""}${e.ente?.website ? ` · ${e.ente.website}` : ""}`,
      );
  } else if ((cmd === "approve" || cmd === "reject") && arg) {
    const user = await UserRepository.findByEmail(arg);
    if (!user || user.role !== "ente") throw new Error(`Nessun ente registrato con l'email ${arg}`);
    await UserRepository.setEnteStatus(user._id, cmd === "approve" ? "approved" : "rejected", reason);
    if (cmd === "approve") {
      const qr = await EnteService.ensurePrimaryQr(user as unknown as UserDoc);
      console.log(`✔ ${user.ente?.name} approvato. Codice QR principale: ${qr.code} (${env.publicAppUrl}/join/${qr.code})`);
    } else console.log(`✖ ${user.ente?.name} rifiutato${reason ? `: ${reason}` : ""}.`);
  } else {
    console.log("Uso: ente list [stato] | ente approve <email> | ente reject <email> \"motivo\"");
    process.exitCode = 1;
  }
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
} finally {
  await disconnectDb();
}
