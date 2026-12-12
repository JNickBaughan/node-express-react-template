import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFound } from "./middleware/not-found.js";
import { requestLogger } from "./middleware/request-logger.js";
import { serveClient } from "./middleware/serve-client.js";
import { healthRouter } from "./routes/health.js";
import { itemsRouter } from "./routes/items.js";
import { todosRouter } from "./routes/todos.js";

export async function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      contentSecurityPolicy: env.isProduction
        ? undefined
        : {
            directives: {
              defaultSrc: ["'self'"],
              baseUri: ["'self'"],
              fontSrc: ["'self'", "https:", "data:"],
              formAction: ["'self'"],
              frameAncestors: ["'self'"],
              imgSrc: ["'self'", "data:"],
              objectSrc: ["'none'"],
              scriptSrc: ["'self'", "'unsafe-eval'"],
              scriptSrcAttr: ["'none'"],
              styleSrc: ["'self'", "https:", "'unsafe-inline'"],
              connectSrc: ["'self'"],
            },
          },
    }),
  );
  app.use(
    cors({
      origin: env.corsOrigin,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(requestLogger);

  app.get("/api", (_req, res) => {
    res.json({
      name: "node-express-api",
      status: "ok",
      endpoints: {
        health: "GET /health",
        items: "GET /api/items",
        todos: "GET /api/todos",
      },
    });
  });

  app.use(healthRouter);
  app.use("/api/items", itemsRouter);
  app.use("/api/todos", todosRouter);

  if (env.isProduction) {
    app.use(serveClient());
  } else {
    const { attachDevClient } = await import("./middleware/dev-client.js");
    await attachDevClient(app);
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
