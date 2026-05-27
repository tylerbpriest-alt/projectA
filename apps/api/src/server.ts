import cors from "cors";
import express from "express";
import type { AppConfig } from "./env.js";

export function createApp(config: AppConfig) {
  const app = express();

  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true,
    }),
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/", (_req, res) => {
    res.json({ service: "crisiscoms-api" });
  });

  return app;
}
