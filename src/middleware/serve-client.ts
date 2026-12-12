import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextFunction, Request, Response } from "express";
import express from "express";

const clientDist = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "client",
  "dist",
);

function clientIndexPath(): string {
  return path.join(clientDist, "index.html");
}

export function hasClientBuild(): boolean {
  return fs.existsSync(clientIndexPath());
}

export function serveClient(): express.Router {
  const router = express.Router();
  const staticFiles = express.static(clientDist);

  router.use((req: Request, res: Response, next: NextFunction) => {
    if (!hasClientBuild()) {
      next();
      return;
    }

    staticFiles(req, res, next);
  });

  router.use((req: Request, res: Response, next: NextFunction) => {
    if (!hasClientBuild()) {
      next();
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      next();
      return;
    }

    if (req.path.startsWith("/api/") || req.path === "/api" || req.path === "/health") {
      next();
      return;
    }

    res.sendFile(clientIndexPath());
  });

  return router;
}
