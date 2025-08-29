// pages/api/todos/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { get, update, remove } from '../../../lib/db';
import type { Todo } from '../../../lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Todo | { message: string } | { success: boolean }>
) {
  const { id } = req.query;
  const todoId = Array.isArray(id) ? id[0] : id;

  if (!todoId) {
    return res.status(400).json({ message: 'Missing id parameter' });
  }

  if (req.method === 'GET') {
    const todo = await get(todoId);
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    return res.status(200).json(todo);
  }

  if (req.method === 'PUT') {
    const body = req.body ?? {};
    const fields: Partial<Pick<Todo, 'title' | 'completed'>> = {};
    if (typeof body.title === 'string') fields.title = body.title;
    if (typeof body.completed === 'boolean') fields.completed = body.completed;

    const updated = await update(todoId, fields);
    if (!updated) return res.status(404).json({ message: 'Todo not found' });
    return res.status(200).json(updated);
  }

  if (req.method === 'DELETE') {
    const removed = await remove(todoId);
    if (!removed) return res.status(404).json({ message: 'Todo not found' });
    return res.status(200).json({ success: true });
  }

  res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
  res.status(405).json({ message: `Method ${req.method} Not Allowed` });
}
