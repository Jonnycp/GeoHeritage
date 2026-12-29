import { env } from "./config/env.ts";
import { connectDb } from "./data/db.ts";
import { createApp } from "./app.ts";

await connectDb(env.mongoUri);

createApp().listen(env.port, () => {
  console.info(`GeoHeritage API in ascolto su http://localhost:${env.port}`);
});