import type { Todo, TodoPage } from "../types";

interface TodoQuery {
  page?: number;
  pageSize?: number;
}

function isTodo(value: unknown): value is Todo {
  if (!value || typeof value !== "object") {
    return false;
  }

  const todo = value as Record<string, unknown>;
  return (
    typeof todo.id === "string" &&
    typeof todo.title === "string" &&
    typeof todo.isCompleted === "boolean" &&
    typeof todo.createdAt === "string"
  );
}

export async function getTodos({ page = 1, pageSize = 20 }: TodoQuery = {}): Promise<TodoPage> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  const response = await fetch(`/api/todos?${params.toString()}`);
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      body &&
      typeof body === "object" &&
      "message" in body &&
      typeof body.message === "string"
        ? body.message
        : `Could not load todos (${response.status})`;
    throw new Error(message);
  }

  const payload = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const items = Array.isArray(payload.items) ? payload.items.filter(isTodo) : [];

  return {
    items,
    totalCount: Number(payload.totalCount) || 0,
    page: Number(payload.page) || page,
    pageSize: Number(payload.pageSize) || pageSize,
  };
}
