// lib/db.ts
export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

const globalAny = global as any;

// Persist the todos array across module reloads (dev mode / HMR)
if (!globalAny.__todos) {
  globalAny.__todos = [] as Todo[];
}

let todos: Todo[] = globalAny.__todos;

/** Return all todos (shallow copy) */
export async function all(): Promise<Todo[]> {
  // return a copy so external code can't accidentally mutate the internal array
  return todos.slice();
}

/** Core find */
export async function find(id: string): Promise<Todo | undefined> {
  return todos.find((t) => t.id === id);
}

/** Alias for compatibility: get -> find */
export async function get(id: string): Promise<Todo | undefined> {
  return find(id);
}

/** Core create */
export async function create(title: string): Promise<Todo> {
  const now = new Date().toISOString();
  const todo: Todo = {
    id: Math.random().toString(36).slice(2),
    title: title.trim(),
    completed: false,
    createdAt: now,
    updatedAt: now,
  };
  todos.unshift(todo);
  return todo;
}

/** Alias for compatibility: add -> create */
export async function add(title: string): Promise<Todo> {
  return create(title);
}

/**
 * Update a todo. updates can include title and/or completed.
 * Returns the updated todo or null if not found.
 */
export async function update(
  id: string,
  updates: Partial<Pick<Todo, 'title' | 'completed'>>
): Promise<Todo | null> {
  const idx = todos.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  const existing = todos[idx];
  const updated: Todo = {
    ...existing,
    title:
      typeof updates.title === 'string' ? updates.title.trim() : existing.title,
    completed:
      typeof updates.completed === 'boolean' ? updates.completed : existing.completed,
    updatedAt: new Date().toISOString(),
  };
  todos[idx] = updated;
  return updated;
}

/** Remove a todo by id. Returns true if removed, false if not found. */
export async function remove(id: string): Promise<boolean> {
  const idx = todos.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  todos.splice(idx, 1);
  return true;
}
