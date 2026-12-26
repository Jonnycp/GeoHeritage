import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/errors.ts";
import { sanitize } from "./middleware/validate.ts";

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(sanitize);

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}