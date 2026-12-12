import { Router } from "express";
import {
  createItem,
  deleteItem,
  getItem,
  listItems,
  updateItem,
} from "../data/items.js";
import { HttpError } from "../middleware/error-handler.js";
import type { ItemInput } from "../types/item.js";

export const itemsRouter = Router();

function parseItemInput(body: unknown): ItemInput {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Request body must be a JSON object");
  }

  const { name, description } = body as Record<string, unknown>;

  if (typeof name !== "string" || name.trim().length === 0) {
    throw new HttpError(400, "name is required and must be a non-empty string");
  }

  if (description !== undefined && typeof description !== "string") {
    throw new HttpError(400, "description must be a string");
  }

  return {
    name: name.trim(),
    description: typeof description === "string" ? description.trim() : "",
  };
}

function readId(value: string | string[] | undefined): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new HttpError(400, "Item id is required");
  }
  return value;
}

itemsRouter.get("/", (_req, res) => {
  res.json({ data: listItems() });
});

itemsRouter.get("/:id", (req, res) => {
  const item = getItem(readId(req.params.id));
  if (!item) {
    throw new HttpError(404, "Item not found");
  }
  res.json({ data: item });
});

itemsRouter.post("/", (req, res) => {
  const item = createItem(parseItemInput(req.body));
  res.status(201).json({ data: item });
});

itemsRouter.put("/:id", (req, res) => {
  const item = updateItem(readId(req.params.id), parseItemInput(req.body));
  if (!item) {
    throw new HttpError(404, "Item not found");
  }
  res.json({ data: item });
});

itemsRouter.delete("/:id", (req, res) => {
  const deleted = deleteItem(readId(req.params.id));
  if (!deleted) {
    throw new HttpError(404, "Item not found");
  }
  res.status(204).send();
});
