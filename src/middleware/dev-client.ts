import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Express, NextFunction, Request, Response } from "express";
import webpack from "webpack";
import type { Configuration } from "webpack";
import webpackDevMiddleware from "webpack-dev-middleware";
import webpackHotMiddleware from "webpack-hot-middleware";

type WebpackFactory = (
  env: Record<string, unknown>,
  argv: { mode: string },
) => Configuration;

export async function attachDevClient(app: Express): Promise<void> {
  const configUrl = pathToFileURL(path.resolve(process.cwd(), "webpack.config.js")).href;
  const loaded = (await import(configUrl)) as { default: WebpackFactory };
  const config = loaded.default({}, { mode: "development" });
  const compiler = webpack(config);

  app.use(
    webpackDevMiddleware(compiler, {
      publicPath: "/",
    }),
  );
  app.use(webpackHotMiddleware(compiler));

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      next();
      return;
    }

    if (req.path.startsWith("/api") || req.path === "/health") {
      next();
      return;
    }

    const outputFileSystem = compiler.outputFileSystem;
    if (!outputFileSystem) {
      next();
      return;
    }

    const filename = path.join(compiler.outputPath, "index.html");
    outputFileSystem.readFile(filename, (error, file) => {
      if (error || !file) {
        next();
        return;
      }

      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(file);
    });
  });
}
