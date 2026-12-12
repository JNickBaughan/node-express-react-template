import type { Todo, TodoPage } from "./types";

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

function readErrorMessage(body: unknown, fallback: string): string {
  return body &&
    typeof body === "object" &&
    "message" in body &&
    typeof body.message === "string"
    ? body.message
    : fallback;
}

export async function createTodo(title: string): Promise<void> {
  const response = await fetch("/create-todo", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title }),
  });
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(readErrorMessage(body, `Could not create todo (${response.status})`));
  }
}

export async function updateTodo(todo: Pick<Todo, "id" | "title" | "isCompleted">): Promise<void> {
  const response = await fetch("/update-todo", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: todo.id,
      title: todo.title,
      isCompleted: todo.isCompleted,
    }),
  });
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(readErrorMessage(body, `Could not update todo (${response.status})`));
  }
}

export async function getTodos({ page = 1, pageSize = 20 }: TodoQuery = {}): Promise<TodoPage> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  const response = await fetch(`/api/todos?${params.toString()}`);
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(readErrorMessage(body, `Could not load todos (${response.status})`));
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
