import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "HttpError";
  }
}

function readClientErrorStatus(err: unknown): number | undefined {
  if (err instanceof HttpError) {
    return err.status;
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    typeof err.status === "number" &&
    err.status >= 400 &&
    err.status < 500
  ) {
    return err.status;
  }

  if (err instanceof SyntaxError) {
    return 400;
  }

  return undefined;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const clientStatus = readClientErrorStatus(err);
  const status = clientStatus ?? 500;
  const message =
    err instanceof Error ? err.message : "An unexpected error occurred";

  if (status >= 500) {
    console.error(err);
  }

  const clientMessage =
    status === 400 && !(err instanceof HttpError)
      ? "Request body must be valid JSON"
      : message;

  const exposeMessage = err instanceof HttpError || status < 500 || !env.isProduction;

  res.status(status).json({
    error:
      err instanceof HttpError
        ? clientMessage
        : status >= 500
          ? "Internal Server Error"
          : clientMessage,
    message: exposeMessage ? clientMessage : "An unexpected error occurred",
  });
}
