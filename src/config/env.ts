import "dotenv/config";

function readPort(value: string | undefined): number {
  if (!value) {
    return 3000;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`Invalid PORT value: ${value}`);
  }

  return port;
}

function readTodoApiUrl(value: string | undefined, nodeEnv: string): string | undefined {
  const raw = value?.trim();
  if (raw) {
    return raw.replace(/\/+$/, "");
  }

  if (nodeEnv === "production") {
    return undefined;
  }

  return "http://localhost:5220";
}

function readCorsOrigin(value: string | undefined): string | string[] {
  if (!value || value.trim() === "*") {
    return "*";
  }

  const origins = value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return origins.length === 1 ? origins[0]! : origins;
}

const nodeEnv = process.env.NODE_ENV ?? "development";

export const env = {
  port: readPort(process.env.PORT),
  nodeEnv,
  corsOrigin: readCorsOrigin(process.env.CORS_ORIGIN),
  isProduction: nodeEnv === "production",
  todoApiUrl: readTodoApiUrl(process.env.TODO_API_URL, nodeEnv),
};
