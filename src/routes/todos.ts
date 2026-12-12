import { Router } from "express";
import type { Response } from "express";
import { callTodoApi } from "../clients/todo-api.js";
import { HttpError } from "../middleware/error-handler.js";
import type { CreateTodoInput, UpdateTodoInput } from "../types/todo.js";

export const todosRouter = Router();
export const createTodoRouter = Router();

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readId(value: string | string[] | undefined): string {
  if (typeof value !== "string" || !uuidPattern.test(value)) {
    throw new HttpError(400, "Todo id must be a UUID");
  }
  return value;
}

function readPositiveInt(value: unknown, fallback: number, name: string): number {
  if (value === undefined) {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }

  return parsed;
}

function parseCreateInput(body: unknown): CreateTodoInput {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Request body must be a JSON object");
  }

  const { title } = body as Record<string, unknown>;
  if (typeof title !== "string" || title.trim().length === 0) {
    throw new HttpError(400, "title is required and must be a non-empty string");
  }

  return { title: title.trim() };
}

function readBodyId(body: unknown): string {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Request body must be a JSON object");
  }

  const { id } = body as Record<string, unknown>;
  return readId(typeof id === "string" ? id : undefined);
}

function parseUpdateInput(body: unknown): UpdateTodoInput {
  const created = parseCreateInput(body);
  const { isCompleted } = body as Record<string, unknown>;

  if (typeof isCompleted !== "boolean") {
    throw new HttpError(400, "isCompleted is required and must be a boolean");
  }

  return { title: created.title, isCompleted };
}

function sendUpstream(res: Response, status: number, body: unknown): void {
  if (status === 204) {
    res.status(204).send();
    return;
  }

  res.status(status).json(body ?? null);
}

async function createTodo(body: unknown, res: Response): Promise<void> {
  const result = await callTodoApi("/todos", {
    method: "POST",
    body: JSON.stringify(parseCreateInput(body)),
  });
  sendUpstream(res, result.status, result.body);
}

todosRouter.get("/", async (req, res) => {
  const page = readPositiveInt(req.query.page, 1, "page");
  const pageSize = readPositiveInt(req.query.pageSize, 20, "pageSize");
  const result = await callTodoApi(`/todos?page=${page}&pageSize=${pageSize}`);
  sendUpstream(res, result.status, result.body);
});

todosRouter.get("/:id", async (req, res) => {
  const result = await callTodoApi(`/todos/${readId(req.params.id)}`);
  sendUpstream(res, result.status, result.body);
});

todosRouter.post("/", async (req, res) => {
  await createTodo(req.body, res);
});

createTodoRouter.post("/create-todo", async (req, res) => {
  await createTodo(req.body, res);
});

createTodoRouter.put("/update-todo", async (req, res) => {
  const result = await callTodoApi(`/todos/${readBodyId(req.body)}`, {
    method: "PUT",
    body: JSON.stringify(parseUpdateInput(req.body)),
  });
  sendUpstream(res, result.status, result.body);
});

todosRouter.put("/:id", async (req, res) => {
  const result = await callTodoApi(`/todos/${readId(req.params.id)}`, {
    method: "PUT",
    body: JSON.stringify(parseUpdateInput(req.body)),
  });
  sendUpstream(res, result.status, result.body);
});

todosRouter.delete("/:id", async (req, res) => {
  const result = await callTodoApi(`/todos/${readId(req.params.id)}`, {
    method: "DELETE",
  });
  sendUpstream(res, result.status, result.body);
});
