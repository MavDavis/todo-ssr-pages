// pages/todos/[id].tsx
import React, { useState } from 'react';
import type { GetServerSideProps, NextPage } from 'next';
import { get, type Todo } from '../../lib/db';
import Link from 'next/link';
import { useRouter } from 'next/router';

type Props = {
  todo: Todo;
};

export const getServerSideProps: GetServerSideProps<Props> = async (context) => {
  const id = context.params?.id;
  const todoId = Array.isArray(id) ? id[0] : id;
  if (!todoId) {
    return { notFound: true };
  }
  const todo = await get(todoId);
  if (!todo) return { notFound: true };

  return { props: { todo } };
};

const TodoViewPage: NextPage<Props> = ({ todo }) => {
  const [title, setTitle] = useState<string>(todo.title);
  const [completed, setCompleted] = useState<boolean>(todo.completed);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function handleSave(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/todos/${encodeURIComponent(todo.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, completed }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.message || 'Failed to save');
      }
      // navigate back to home (SSR will show latest)
      router.push('/');
    } catch (err: any) {
      alert(err.message ?? 'Error');
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this todo?')) return;
    try {
      const res = await fetch(`/api/todos/${encodeURIComponent(todo.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.message || 'Failed to delete');
      }
      router.push('/');
    } catch (err: any) {
      alert(err.message ?? 'Error');
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">View / Edit Todo</h1>

        <form onSubmit={(e) => handleSave(e)} className="bg-white p-6 rounded shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              className="w-full px-3 py-2 border rounded focus:outline-none focus:ring"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="completed"
              type="checkbox"
              checked={completed}
              onChange={(e) => setCompleted(e.target.checked)}
            />
            <label htmlFor="completed">Completed</label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-60"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>

            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 border rounded text-red-600 hover:bg-red-50"
            >
              Delete
            </button>

            <Link href="/">
              <button className="px-4 py-2 border rounded hover:bg-gray-100">Back</button>
            </Link>
          </div>

          <div className="text-xs text-gray-500">
            Created: {new Date(todo.createdAt).toLocaleString()} • Updated:{' '}
            {new Date(todo.updatedAt).toLocaleString()}
          </div>
        </form>
      </div>
    </main>
  );
};

export default TodoViewPage;
