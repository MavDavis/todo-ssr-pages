// pages/api/todos/index.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { all, add, type Todo } from '../../../lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Todo[] | Todo | { message: string }>
) {
  if (req.method === 'GET') {
    const items = await all();
    return res.status(200).json(items);
  }

  if (req.method === 'POST') {
    const body = req.body ?? {};
    const title = typeof body.title === 'string' ? body.title : '';
    if (!title || title.trim().length === 0) {
      return res.status(400).json({ message: 'Title is required' });
    }
    const todo = await add(title);
    return res.status(201).json(todo);
  }

  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).json({ message: `Method ${req.method} Not Allowed` });
}
