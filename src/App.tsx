import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createTodo, getTodos, updateTodo } from "./api/todos";
import type { Todo } from "./api/types";

const PAGE_SIZE = 20;

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleString();
}

export default function App() {
  const [page, setPage] = useState(1);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState("");
  const titleId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadTodos() {
      setStatus("loading");
      setError("");

      try {
        const result = await getTodos({ page, pageSize: PAGE_SIZE });
        if (cancelled) {
          return;
        }
        setTodos(result.items);
        setTotalCount(result.totalCount);
        setStatus("ready");
      } catch (err) {
        if (cancelled) {
          return;
        }
        setTodos([]);
        setTotalCount(0);
        setError(err instanceof Error ? err.message : "Could not load todos");
        setStatus("error");
      }
    }

    void loadTodos();

    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  useEffect(() => {
    if (!modalOpen) {
      return;
    }

    inputRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        setModalOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen, saving]);

  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function openModal() {
    setTitle("");
    setSaveError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) {
      return;
    }
    setModalOpen(false);
  }

  async function markDone(todo: Todo, isCompleted: boolean) {
    if (todo.isCompleted === isCompleted || updatingId) {
      return;
    }

    setUpdatingId(todo.id);
    setUpdateError("");

    try {
      await updateTodo({ id: todo.id, title: todo.title, isCompleted });
      setReloadKey((value) => value + 1);
    } catch (err) {
      setUpdateError(
        err instanceof Error ? err.message : "Could not update todo",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) {
      setSaveError("Enter a title for the todo.");
      inputRef.current?.focus();
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
      await createTodo(nextTitle);
      setModalOpen(false);
      setTitle("");
      if (page !== 1) {
        setPage(1);
      } else {
        setReloadKey((value) => value + 1);
      }
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Could not create todo",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <header className="header">
        <div>
          <p className="eyebrow">Todo list</p>
          <h1>Todos</h1>
        </div>
        <button type="button" onClick={openModal}>
          Create todo
        </button>
      </header>

      {status === "loading" ? <p className="status">Loading todos…</p> : null}

      {status === "error" ? (
        <p className="status error" role="alert">
          {error}
        </p>
      ) : null}

      {updateError ? (
        <p className="status error" role="alert">
          {updateError}
        </p>
      ) : null}

      {status === "ready" && todos.length === 0 ? (
        <p className="status">No todos yet.</p>
      ) : null}

      {status === "ready" && todos.length > 0 ? (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className={todo.isCompleted ? "todo done" : "todo"}
            >
              <div>
                <p className="title">{todo.title}</p>
                <p className="meta">{formatDate(todo.createdAt)}</p>
              </div>
              <div className="todo-actions">
                <span className="badge">Open</span>
                {todo.isCompleted ? (
                  <button
                    type="button"
                    className="done-button"
                    disabled={updatingId !== null}
                    onClick={() => void markDone(todo, false)}
                  >
                    {updatingId === todo.id ? "Saving…" : "Reopen"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="done-button"
                    disabled={updatingId !== null}
                    onClick={() => void markDone(todo, true)}
                  >
                    {updatingId === todo.id ? "Saving…" : "Done"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {status === "ready" && totalCount > PAGE_SIZE ? (
        <nav className="pager" aria-label="Todo pages">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((value) => value - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {pageCount}
          </span>
          <button
            type="button"
            disabled={page >= pageCount}
            onClick={() => setPage((value) => value + 1)}
          >
            Next
          </button>
        </nav>
      ) : null}

      {modalOpen ? (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id={titleId}>Create todo</h2>
            <form onSubmit={onSave}>
              <label htmlFor={inputId}>Title</label>
              <input
                ref={inputRef}
                id={inputId}
                name="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                autoComplete="off"
                disabled={saving}
              />
              {saveError ? (
                <p className="status error" role="alert">
                  {saveError}
                </p>
              ) : null}
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}
