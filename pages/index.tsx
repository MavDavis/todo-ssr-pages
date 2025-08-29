// pages/index.tsx
import React, { useState } from "react";
import type { GetServerSideProps, NextPage } from "next";
import Link from "next/link";
import { all, type Todo } from "../lib/db";

type Props = {
  todos: Todo[];
};

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const todos = await all();
  return { props: { todos } };
};

const HomePage: NextPage<Props> = ({ todos: initialTodos }) => {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return alert("Please enter a title");
    setLoading(true);
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.message || "Failed to add todo");
      }
      const newTodo: Todo = await res.json();
      setTodos([newTodo, ...todos]); // update state, no reload
      setTitle("");
    } catch (err: any) {
      alert(err.message ?? "Error");
    } finally {
      setLoading(false);
    }
  }

  async function toggleComplete(todo: Todo) {
    try {
      const res = await fetch(`/api/todos/${encodeURIComponent(todo.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated: Todo = await res.json();
      setTodos(todos.map((t) => (t.id === updated.id ? updated : t)));
    } catch {
      alert("Failed to update todo");
    }
  }

  async function deleteTodo(id: string) {
    if (!confirm("Delete this todo?")) return;
    try {
      const res = await fetch(`/api/todos/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setTodos(todos.filter((t) => t.id !== id));
    } catch {
      alert("Failed to delete");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">SSR Todo List</h1>

        <form onSubmit={handleAdd} className="mb-6 flex gap-2">
          <input
            className="flex-1 px-3 py-2 border rounded shadow-sm focus:outline-none focus:ring"
            placeholder="New todo title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Adding..." : "Add"}
          </button>
        </form>

        <section className="space-y-3">
          {todos.length === 0 && (
            <p className="text-gray-600">No todos yet — add one above.</p>
          )}

          {todos.map((todo) => (
            <div
              key={todo.id}
              className="bg-white p-4 rounded shadow-sm flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <input
                  id={`cb-${todo.id}`}
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleComplete(todo)}
                  className="w-5 h-5"
                />
                <label htmlFor={`cb-${todo.id}`} className="select-none">
                  <Link href={`/todos/${todo.id}`}>
                    <span
                      className={`hover:underline ${
                        todo.completed ? "line-through text-gray-500" : ""
                      }`}
                    >
                      {todo.title}
                    </span>
                  </Link>
                  <div className="text-xs text-gray-400">
                    Created: {new Date(todo.createdAt).toLocaleString()}
                  </div>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/todos/${todo.id}`}
                  className="text-sm px-3 py-1 border rounded hover:bg-gray-100"
                >
                  View
                </Link>

                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-sm px-3 py-1 border rounded text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
};

export default HomePage;
