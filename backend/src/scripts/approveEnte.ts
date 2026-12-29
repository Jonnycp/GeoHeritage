import { connectDb, disconnectDb } from "../data/db.ts";
import { UserModel } from "../data/models/User.ts";
import { env } from "../config/env.ts";

const [email, status, ...reasonParts] = process.argv.slice(2);
if (!email || (status !== "approved" && status !== "rejected")) {
  throw new Error("Uso: npm run approve-ente -- <email> <approved|rejected> [motivo]");
}

await connectDb(env.mongoUri);
try {
  const user = await UserModel.findOne({ email: email.toLowerCase(), role: "ente" });
  if (!user?.ente) throw new Error(`Ente non trovato: ${email}`);
  user.ente.status = status;
  user.ente.reviewedAt = new Date();
  user.ente.rejectionReason = status === "rejected" ? reasonParts.join(" ").trim() : undefined;
  await user.save();
  console.info(`Ente ${email}: ${status}`);
} finally {
  await disconnectDb();
}
