"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearStoredToken, getStoredToken } from "@/lib/client-auth";

type TodoItem = {
  id: string;
  title: string;
  isCompleted: boolean;
  createdDate: string;
};

type TodoApiResponse = {
  todo?: TodoItem;
  todos?: TodoItem[];
  error?: string;
};

export default function TodosPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  useEffect(() => {
    const savedToken = getStoredToken();
    setToken(savedToken);

    if (!savedToken) {
      setIsLoading(false);
      return;
    }

    void loadTodos(savedToken);
  }, []);

  async function loadTodos(currentToken: string) {
    setIsLoading(true);

    try {
      const response = await fetch("/api/todos", {
        headers: {
          Authorization: `Bearer ${currentToken}`
        }
      });

      const payload = (await response.json()) as TodoApiResponse;
      if (!response.ok || !payload.todos) {
        if (response.status === 401) {
          clearStoredToken();
          setToken(null);
          throw new Error("Session expired. Please login again.");
        }

        throw new Error(payload.error ?? "Could not load TODOs");
      }

      setTodos(payload.todos);
      setStatusMessage("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not load TODOs";
      setStatusMessage(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function onAddTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      setStatusMessage("Please login first.");
      return;
    }

    setIsAdding(true);
    setStatusMessage("");

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title: newTitle })
      });

      const payload = (await response.json()) as TodoApiResponse;
      if (!response.ok || !payload.todo) {
        throw new Error(payload.error ?? "Could not add TODO");
      }

      setTodos((previous) => [payload.todo as TodoItem, ...previous]);
      setNewTitle("");
      setStatusMessage("TODO added.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not add TODO";
      setStatusMessage(message);
    } finally {
      setIsAdding(false);
    }
  }

  async function toggleCompleted(todo: TodoItem) {
    if (!token) {
      return;
    }

    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isCompleted: !todo.isCompleted })
      });

      const payload = (await response.json()) as TodoApiResponse;
      if (!response.ok || !payload.todo) {
        throw new Error(payload.error ?? "Could not update TODO");
      }

      setTodos((previous) =>
        previous.map((item) => (item.id === todo.id ? (payload.todo as TodoItem) : item))
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not update TODO";
      setStatusMessage(message);
    }
  }

  async function saveEditedTodo(todoId: string) {
    if (!token) {
      return;
    }

    try {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title: editingTitle })
      });

      const payload = (await response.json()) as TodoApiResponse;
      if (!response.ok || !payload.todo) {
        throw new Error(payload.error ?? "Could not save TODO");
      }

      setTodos((previous) =>
        previous.map((item) => (item.id === todoId ? (payload.todo as TodoItem) : item))
      );
      setEditingTodoId(null);
      setEditingTitle("");
      setStatusMessage("TODO updated.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save TODO";
      setStatusMessage(message);
    }
  }

  async function deleteTodo(todoId: string) {
    if (!token) {
      return;
    }

    try {
      const response = await fetch(`/api/todos/${todoId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const payload = (await response.json()) as TodoApiResponse;
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not delete TODO");
      }

      setTodos((previous) => previous.filter((item) => item.id !== todoId));
      if (editingTodoId === todoId) {
        setEditingTodoId(null);
        setEditingTitle("");
      }
      setStatusMessage("TODO deleted.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not delete TODO";
      setStatusMessage(message);
    }
  }

  function onStartEditing(todo: TodoItem) {
    setEditingTodoId(todo.id);
    setEditingTitle(todo.title);
  }

  function onLogout() {
    clearStoredToken();
    setToken(null);
    setTodos([]);
    setStatusMessage("Logged out");
    router.push("/auth");
  }

  return (
    <main>
      <section className="hero hero-single">
        <aside className="card auth-card">
          {!token ? (
            <p>You are not logged in. Continue to the Auth page first.</p>
          ) : (
            <form className="add-form" onSubmit={onAddTodo}>
              <label htmlFor="new-title">New TODO</label>
              <div className="inline-actions">
                <input
                  className="text-input"
                  id="new-title"
                  onChange={(event) => setNewTitle(event.target.value)}
                  placeholder="Write a task title"
                  required
                  value={newTitle}
                />
                <button className="primary-button" disabled={isAdding} type="submit">
                  {isAdding ? "Adding..." : "Add"}
                </button>
                <button className="secondary-button" type="button" onClick={onLogout}>
                  Logout
                </button>
              </div>
            </form>
          )}
          {statusMessage ? <p className="status-line">{statusMessage}</p> : null}
        </aside>
      </section>

      <section className="section-grid todos-grid">
        <article className="card">
          <h2>My TODOs</h2>
          {isLoading ? (
            <p>Loading TODOs...</p>
          ) : !token ? (
            <p>Authenticate to load your TODO list.</p>
          ) : todos.length === 0 ? (
            <p>No TODO items yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Completed</th>
                    <th>Title</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {todos.map((todo) => {
                    const isEditing = editingTodoId === todo.id;
                    return (
                      <tr key={todo.id}>
                        <td>
                          <input
                            aria-label={`Mark ${todo.title} as completed`}
                            checked={todo.isCompleted}
                            onChange={() => {
                              void toggleCompleted(todo);
                            }}
                            type="checkbox"
                          />
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              className="text-input"
                              onChange={(event) => setEditingTitle(event.target.value)}
                              value={editingTitle}
                            />
                          ) : (
                            <span className={todo.isCompleted ? "todo-title complete" : "todo-title"}>
                              {todo.title}
                            </span>
                          )}
                        </td>
                        <td>{new Date(todo.createdDate).toLocaleString()}</td>
                        <td>
                          <div className="inline-actions">
                            {isEditing ? (
                              <>
                                <button
                                  className="secondary-button"
                                  onClick={() => {
                                    void saveEditedTodo(todo.id);
                                  }}
                                  type="button"
                                >
                                  Save
                                </button>
                                <button
                                  className="secondary-button"
                                  onClick={() => setEditingTodoId(null)}
                                  type="button"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                className="secondary-button"
                                onClick={() => onStartEditing(todo)}
                                type="button"
                              >
                                Edit
                              </button>
                            )}
                            <button
                              className="danger-button"
                              onClick={() => {
                                void deleteTodo(todo.id);
                              }}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </section>
    </main>
  );
}
