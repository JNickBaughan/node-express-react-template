import { randomUUID } from "node:crypto";
import type { Item, ItemInput } from "../types/item.js";

const items = new Map<string, Item>();

const seed: ItemInput[] = [
  { name: "Notebook", description: "A starter item stored in memory." },
  { name: "Pen", description: "Replace this store when you add a database." },
];

for (const input of seed) {
  const now = new Date().toISOString();
  const item: Item = {
    id: randomUUID(),
    name: input.name,
    description: input.description,
    createdAt: now,
    updatedAt: now,
  };
  items.set(item.id, item);
}

export function listItems(): Item[] {
  return [...items.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function getItem(id: string): Item | undefined {
  return items.get(id);
}

export function createItem(input: ItemInput): Item {
  const now = new Date().toISOString();
  const item: Item = {
    id: randomUUID(),
    name: input.name,
    description: input.description,
    createdAt: now,
    updatedAt: now,
  };
  items.set(item.id, item);
  return item;
}

export function updateItem(id: string, input: ItemInput): Item | undefined {
  const existing = items.get(id);
  if (!existing) {
    return undefined;
  }

  const item: Item = {
    ...existing,
    name: input.name,
    description: input.description,
    updatedAt: new Date().toISOString(),
  };
  items.set(id, item);
  return item;
}

export function deleteItem(id: string): boolean {
  return items.delete(id);
}
