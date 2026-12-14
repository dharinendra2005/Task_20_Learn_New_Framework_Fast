import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getServerConfig } from "./config.ts";
import type {
  CreateTaskInput,
  Task,
  TaskStats,
  UpdateTaskInput,
} from "./types.ts";

export class TaskStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TaskStorageError";
  }
}

const INITIAL_SEED_TASKS: Omit<Task, "id">[] = [
  {
    title: "Explore Next.js App Router file conventions",
    description:
      "Review how app/page.tsx, app/layout.tsx, error.tsx, and api/**/route.ts work together.",
    priority: "high",
    status: "completed",
    category: "Learning",
    dueDate: "2026-12-14",
    createdAt: "2026-12-14T09:00:00.000Z",
    updatedAt: "2026-12-14T10:30:00.000Z",
    completedAt: "2026-12-14T10:30:00.000Z",
  },
  {
    title: "Verify Next.js 16 Route Handler async params",
    description:
      "Confirm dynamic segments use await params and handle invalid IDs with 404 responses.",
    priority: "high",
    status: "in_progress",
    category: "Backend",
    dueDate: "2026-12-15",
    createdAt: "2026-12-14T11:00:00.000Z",
    updatedAt: "2026-12-14T11:15:00.000Z",
    completedAt: null,
  },
  {
    title: "Write API and validation unit tests",
    description:
      "Test CRUD endpoints, edge cases, malformed JSON handling, and input limits.",
    priority: "medium",
    status: "pending",
    category: "Testing",
    dueDate: "2026-12-16",
    createdAt: "2026-12-14T12:00:00.000Z",
    updatedAt: "2026-12-14T12:00:00.000Z",
    completedAt: null,
  },
];

// Serialize write operations per process to prevent concurrent write races.
let writeQueue: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(operation: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(operation, operation);
  writeQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function resolveDataFilePath(customFilePath?: string): string {
  return customFilePath ?? getServerConfig().dataFilePath;
}

async function writeTasksAtomically(
  filePath: string,
  tasks: Task[],
): Promise<void> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tempPath = path.join(
    dir,
    `${path.basename(filePath)}.${process.pid}.${randomUUID()}.tmp`,
  );
  await fs.writeFile(tempPath, JSON.stringify(tasks, null, 2), "utf-8");
  await fs.rename(tempPath, filePath);
}

async function readOrInitializeTasks(filePath: string): Promise<Task[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new TaskStorageError(
        "Task storage file is corrupted (expected a JSON array).",
      );
    }
    return parsed as Task[];
  } catch (err) {
    if (
      err instanceof Error &&
      "code" in err &&
      (err as NodeJS.ErrnoException).code === "ENOENT"
    ) {
      const seeded: Task[] = INITIAL_SEED_TASKS.map((task) => ({
        ...task,
        id: randomUUID(),
      }));
      await writeTasksAtomically(filePath, seeded);
      return seeded;
    }
    if (err instanceof SyntaxError) {
      throw new TaskStorageError(
        "Task storage file contains invalid JSON and could not be parsed.",
      );
    }
    throw err;
  }
}

export function computeTaskStats(tasks: Task[]): TaskStats {
  return {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    inProgress: tasks.filter((t) => t.status === "in_progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  };
}

export async function listTasks(customFilePath?: string): Promise<Task[]> {
  const filePath = resolveDataFilePath(customFilePath);
  const tasks = await readOrInitializeTasks(filePath);
  return [...tasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getTaskById(
  id: string,
  customFilePath?: string,
): Promise<Task | null> {
  const filePath = resolveDataFilePath(customFilePath);
  const tasks = await readOrInitializeTasks(filePath);
  return tasks.find((task) => task.id === id) ?? null;
}

export async function createTask(
  input: Required<CreateTaskInput>,
  customFilePath?: string,
): Promise<Task> {
  const filePath = resolveDataFilePath(customFilePath);
  return enqueueWrite(async () => {
    const tasks = await readOrInitializeTasks(filePath);
    const now = new Date().toISOString();
    const newTask: Task = {
      id: randomUUID(),
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: input.status,
      category: input.category,
      dueDate: input.dueDate,
      createdAt: now,
      updatedAt: now,
      completedAt: input.status === "completed" ? now : null,
    };

    const nextTasks = [newTask, ...tasks];
    await writeTasksAtomically(filePath, nextTasks);
    return newTask;
  });
}

export async function updateTask(
  id: string,
  updates: UpdateTaskInput,
  customFilePath?: string,
): Promise<Task | null> {
  const filePath = resolveDataFilePath(customFilePath);
  return enqueueWrite(async () => {
    const tasks = await readOrInitializeTasks(filePath);
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return null;
    }

    const existing = tasks[index];
    const now = new Date().toISOString();
    const nextStatus = updates.status ?? existing.status;

    let nextCompletedAt = existing.completedAt;
    if (nextStatus === "completed" && existing.status !== "completed") {
      nextCompletedAt = now;
    } else if (nextStatus !== "completed") {
      nextCompletedAt = null;
    }

    const updated: Task = {
      ...existing,
      ...(updates.title !== undefined ? { title: updates.title } : {}),
      ...(updates.description !== undefined
        ? { description: updates.description }
        : {}),
      ...(updates.priority !== undefined ? { priority: updates.priority } : {}),
      ...(updates.category !== undefined ? { category: updates.category } : {}),
      ...(updates.dueDate !== undefined ? { dueDate: updates.dueDate } : {}),
      status: nextStatus,
      updatedAt: now,
      completedAt: nextCompletedAt,
    };

    const nextTasks = [...tasks];
    nextTasks[index] = updated;
    await writeTasksAtomically(filePath, nextTasks);
    return updated;
  });
}

export async function deleteTask(
  id: string,
  customFilePath?: string,
): Promise<Task | null> {
  const filePath = resolveDataFilePath(customFilePath);
  return enqueueWrite(async () => {
    const tasks = await readOrInitializeTasks(filePath);
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return null;
    }

    const [removed] = tasks.splice(index, 1);
    await writeTasksAtomically(filePath, tasks);
    return removed;
  });
}
