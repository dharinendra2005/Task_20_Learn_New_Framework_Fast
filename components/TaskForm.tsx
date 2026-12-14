"use client";

import { useState } from "react";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/types";
import {
  CATEGORY_MAX_LENGTH,
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
} from "@/lib/validation";

interface TaskFormProps {
  editingTask: Task | null;
  submitting: boolean;
  serverFieldErrors: Record<string, string>;
  onSubmit: (values: {
    title: string;
    description: string;
    priority: TaskPriority;
    status: TaskStatus;
    category: string;
    dueDate: string;
  }) => Promise<boolean>;
  onCancelEdit: () => void;
}

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

export default function TaskForm({
  editingTask,
  submitting,
  serverFieldErrors,
  onSubmit,
  onCancelEdit,
}: TaskFormProps) {
  const [title, setTitle] = useState(editingTask?.title ?? "");
  const [description, setDescription] = useState(editingTask?.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? "medium",
  );
  const [status, setStatus] = useState<TaskStatus>(
    editingTask?.status ?? "pending",
  );
  const [category, setCategory] = useState(editingTask?.category ?? "General");
  const [dueDate, setDueDate] = useState(editingTask?.dueDate ?? "");
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const mergedErrors = { ...serverFieldErrors, ...clientErrors };

  function validateClient(): boolean {
    const errors: Record<string, string> = {};
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < TITLE_MIN_LENGTH) {
      errors.title = `Title must be at least ${TITLE_MIN_LENGTH} characters.`;
    } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
      errors.title = `Title cannot exceed ${TITLE_MAX_LENGTH} characters.`;
    }
    if (description.trim().length > DESCRIPTION_MAX_LENGTH) {
      errors.description = `Description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters.`;
    }
    if (category.trim().length > CATEGORY_MAX_LENGTH) {
      errors.category = `Category cannot exceed ${CATEGORY_MAX_LENGTH} characters.`;
    }
    setClientErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateClient()) return;

    const succeeded = await onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      category: category.trim() || "General",
      dueDate,
    });

    if (succeeded && !editingTask) {
      setTitle("");
      setDescription("");
      setPriority("medium");
      setStatus("pending");
      setCategory("General");
      setDueDate("");
      setClientErrors({});
    }
  }

  return (
    <section
      aria-labelledby="task-form-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2
            id="task-form-heading"
            className="text-lg font-semibold text-slate-900"
          >
            {editingTask ? "Edit Task" : "Add New Task"}
          </h2>
          <p className="text-xs text-slate-500">
            {editingTask
              ? "Update the task details below and save your changes."
              : "Create a task with priority, category, and optional due date."}
          </p>
        </div>
        {editingTask && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Cancel Edit
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="task-title"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Task Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="task-title"
            name="title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (clientErrors.title) {
                setClientErrors((prev) => ({ ...prev, title: "" }));
              }
            }}
            placeholder="e.g., Build Next.js Route Handler tests"
            maxLength={TITLE_MAX_LENGTH}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
              mergedErrors.title
                ? "border-rose-400 bg-rose-50/40 focus:ring-rose-200"
                : "border-slate-300 bg-white focus:border-indigo-500 focus:ring-indigo-100"
            }`}
          />
          <div className="mt-1 flex items-center justify-between text-xs">
            {mergedErrors.title ? (
              <p role="alert" className="font-medium text-rose-600">
                {mergedErrors.title}
              </p>
            ) : (
              <span className="text-slate-400">
                Minimum {TITLE_MIN_LENGTH} characters
              </span>
            )}
            <span className="text-slate-400">
              {title.trim().length}/{TITLE_MAX_LENGTH}
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="task-description"
            name="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional notes, acceptance criteria, or learning steps..."
            maxLength={DESCRIPTION_MAX_LENGTH}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          {mergedErrors.description && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {mergedErrors.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-priority"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="task-status"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Status
            </label>
            <select
              id="task-status"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-category"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Category
            </label>
            <input
              id="task-category"
              name="category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              maxLength={CATEGORY_MAX_LENGTH}
              placeholder="e.g., Learning, API, UI"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {mergedErrors.category && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {mergedErrors.category}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-due-date"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Due Date
            </label>
            <input
              id="task-due-date"
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {mergedErrors.dueDate && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {mergedErrors.dueDate}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? editingTask
              ? "Saving Changes..."
              : "Creating Task..."
            : editingTask
              ? "Save Task Changes"
              : "Create Task"}
        </button>
      </form>
    </section>
  );
}
