import { env } from "../config/env.js";
import { HttpError } from "../middleware/error-handler.js";

const REQUEST_TIMEOUT_MS = 10_000;

export interface TodoApiResponse {
  status: number;
  body: unknown;
}

function requireTodoApiUrl(): string {
  if (!env.todoApiUrl) {
    throw new HttpError(503, "TODO_API_URL is not configured");
  }

  return env.todoApiUrl;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const text = await response.text();
  if (!text) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  return text;
}

export async function callTodoApi(
  path: string,
  init: RequestInit = {},
): Promise<TodoApiResponse> {
  const baseUrl = requireTodoApiUrl();
  const url = `${baseUrl}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        accept: "application/json",
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...init.headers,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    throw new HttpError(
      502,
      timedOut
        ? `The todo API at ${baseUrl} did not respond in time`
        : `The todo API at ${baseUrl} could not be reached`,
    );
  }

  return {
    status: response.status,
    body: await readBody(response),
  };
}
