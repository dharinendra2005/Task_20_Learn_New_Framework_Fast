"use client";

import { useState } from "react";
import {
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/types";

interface TaskListProps {
  tasks: Task[];
  busyTaskId: string | null;
  onStatusChange: (task: Task, nextStatus: TaskStatus) => Promise<void>;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => Promise<void>;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: "bg-rose-50 text-rose-700 ring-rose-200",
  medium: "bg-amber-50 text-amber-700 ring-amber-200",
  low: "bg-sky-50 text-sky-700 ring-sky-200",
};

const STATUS_STYLES: Record<TaskStatus, string> = {
  pending: "bg-slate-100 text-slate-700 ring-slate-200",
  in_progress: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

export default function TaskList({
  tasks,
  busyTaskId,
  onStatusChange,
  onEdit,
  onDelete,
}: TaskListProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-base font-medium text-slate-800">
          No tasks match the current view
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Add a new task using the form or clear your search and status filters.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3" aria-label="Task list">
      {tasks.map((task) => {
        const isBusy = busyTaskId === task.id;
        const isCompleted = task.status === "completed";
        const isConfirmingDelete = confirmDeleteId === task.id;

        return (
          <li
            key={task.id}
            data-testid={`task-card-${task.id}`}
            className={`rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5 ${
              isCompleted
                ? "border-emerald-200 bg-emerald-50/20"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  disabled={isBusy}
                  aria-label={
                    isCompleted
                      ? `Mark "${task.title}" as pending`
                      : `Mark "${task.title}" as completed`
                  }
                  onClick={() =>
                    onStatusChange(
                      task,
                      isCompleted ? "pending" : "completed",
                    )
                  }
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs font-bold transition ${
                    isCompleted
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white text-transparent hover:border-indigo-500"
                  }`}
                >
                  ✓
                </button>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`text-base font-semibold ${
                        isCompleted
                          ? "text-slate-500 line-through"
                          : "text-slate-900"
                      }`}
                    >
                      {task.title}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${STATUS_STYLES[task.status]}`}
                    >
                      {STATUS_LABELS[task.status]}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ${PRIORITY_STYLES[task.priority]}`}
                    >
                      {task.priority}
                    </span>
                  </div>

                  {task.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {task.category}
                    </span>
                    {task.dueDate && <span>Due: {task.dueDate}</span>}
                    {task.completedAt && (
                      <span className="text-emerald-700">
                        Completed:{" "}
                        {new Date(task.completedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                <label className="sr-only" htmlFor={`status-${task.id}`}>
                  Change status for {task.title}
                </label>
                <select
                  id={`status-${task.id}`}
                  disabled={isBusy}
                  value={task.status}
                  onChange={(e) =>
                    onStatusChange(task, e.target.value as TaskStatus)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500"
                >
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onEdit(task)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Edit
                </button>

                {isConfirmingDelete ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={async () => {
                        await onDelete(task);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteId(task.id)}
                    className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
