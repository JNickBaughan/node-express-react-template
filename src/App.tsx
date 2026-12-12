import { useEffect, useState } from "react";
import { getTodos } from "./api/todos";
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
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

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

  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <main className="page">
      <header className="header">
        <div>
          <p className="eyebrow">Todo list</p>
          <h1>Todos</h1>
        </div>
        <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
          Refresh
        </button>
      </header>

      {status === "loading" ? <p className="status">Loading todos…</p> : null}

      {status === "error" ? (
        <p className="status error" role="alert">
          {error}
        </p>
      ) : null}

      {status === "ready" && todos.length === 0 ? (
        <p className="status">No todos yet.</p>
      ) : null}

      {status === "ready" && todos.length > 0 ? (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className={todo.isCompleted ? "todo done" : "todo"}>
              <div>
                <p className="title">{todo.title}</p>
                <p className="meta">{formatDate(todo.createdAt)}</p>
              </div>
              <span className="badge">{todo.isCompleted ? "Done" : "Open"}</span>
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
    </main>
  );
}
