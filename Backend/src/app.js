import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { env } from "./config/env.js";
import { checkDatabaseConnection, isDatabaseConfigured } from "./config/db.js";
import { apiRouter } from "./routes/index.js";
import { notFoundHandler } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
  app.use(
    rateLimit({
      windowMs: env.rateLimitWindowMs,
      limit: env.rateLimitMax,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.get("/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "railflow-api",
      persistence: isDatabaseConfigured() ? "postgres" : "memory",
    });
  });

  app.get("/health/db", async (_req, res, next) => {
    try {
      const database = await checkDatabaseConnection();
      res.status(database.ok ? 200 : 503).json({
        status: database.ok ? "ok" : "unavailable",
        service: "railflow-api",
        database,
      });
    } catch (error) {
      next(error);
    }
  });

  app.use("/api/v1", apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
