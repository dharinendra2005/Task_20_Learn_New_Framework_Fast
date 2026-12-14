"use client";

import { useMemo, useState } from "react";
import {
  TASK_PRIORITIES,
  type ApiErrorResponse,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/types";
import TaskForm from "./TaskForm";
import TaskList from "./TaskList";

interface TaskDashboardProps {
  initialTasks: Task[];
}

type FilterStatus = "all" | TaskStatus;
type FilterPriority = "all" | TaskPriority;

interface FeedbackBanner {
  type: "success" | "error";
  message: string;
}

const STATUS_FILTER_OPTIONS: { value: FilterStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export default function TaskDashboard({ initialTasks }: TaskDashboardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string>
  >({});

  const stats = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === "pending").length;
    const inProgress = tasks.filter((t) => t.status === "in_progress").length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const completionRate =
      total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, pending, inProgress, completed, completionRate };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (priorityFilter !== "all" && task.priority !== priorityFilter) {
        return false;
      }
      if (q) {
        const text =
          `${task.title} ${task.description} ${task.category}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, searchQuery]);

  async function refreshFromServer() {
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Could not refresh tasks from server.");
      }
      const data = (await res.json()) as { tasks: Task[] };
      setTasks(data.tasks);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to refresh task list.",
      });
    }
  }

  async function handleFormSubmit(values: {
    title: string;
    description: string;
    priority: TaskPriority;
    status: TaskStatus;
    category: string;
    dueDate: string;
  }): Promise<boolean> {
    setSubmitting(true);
    setServerFieldErrors({});
    setFeedback(null);

    try {
      const isEdit = editingTask !== null;
      const endpoint = isEdit ? `/api/tasks/${editingTask.id}` : "/api/tasks";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          dueDate: values.dueDate || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const errPayload = data as ApiErrorResponse;
        setServerFieldErrors(errPayload.details ?? {});
        setFeedback({
          type: "error",
          message: errPayload.error || "Unable to save task.",
        });
        return false;
      }

      const savedTask = data.task as Task;
      if (isEdit) {
        setTasks((prev) =>
          prev.map((item) => (item.id === savedTask.id ? savedTask : item)),
        );
        setEditingTask(null);
      } else {
        setTasks((prev) => [savedTask, ...prev]);
      }

      setFeedback({
        type: "success",
        message:
          (data.message as string) ||
          (isEdit ? "Task updated successfully." : "Task created successfully."),
      });
      return true;
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while saving task. Please try again.",
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(task: Task, nextStatus: TaskStatus) {
    if (task.status === nextStatus) return;
    setBusyTaskId(task.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        const errPayload = data as ApiErrorResponse;
        setFeedback({
          type: "error",
          message: errPayload.error || "Failed to update task status.",
        });
        return;
      }

      const updated = data.task as Task;
      setTasks((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      if (editingTask?.id === updated.id) {
        setEditingTask(updated);
      }
      setFeedback({
        type: "success",
        message: `Updated "${updated.title}" to ${updated.status.replace("_", " ")}.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating status.",
      });
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleDelete(task: Task) {
    setBusyTaskId(task.id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        const errPayload = data as ApiErrorResponse;
        setFeedback({
          type: "error",
          message: errPayload.error || "Failed to delete task.",
        });
        return;
      }

      setTasks((prev) => prev.filter((item) => item.id !== task.id));
      if (editingTask?.id === task.id) {
        setEditingTask(null);
      }
      setFeedback({
        type: "success",
        message: (data.message as string) || `Deleted "${task.title}".`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while deleting task.",
      });
    } finally {
      setBusyTaskId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <section aria-label="Task summary statistics">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total Tasks
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Pending
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-700">
              {stats.pending}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">
              In Progress
            </p>
            <p className="mt-1 text-2xl font-bold text-indigo-700">
              {stats.inProgress}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-600">
              Completed ({stats.completionRate}%)
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">
              {stats.completed}
            </p>
          </div>
        </div>

        <div className="mt-3 overflow-hidden rounded-full bg-slate-200 h-2">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${stats.completionRate}%` }}
            role="progressbar"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall task completion progress"
          />
        </div>
      </section>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="rounded px-2 py-0.5 text-xs font-semibold opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Responsive Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4">
          <TaskForm
            key={editingTask ? `${editingTask.id}-${editingTask.updatedAt}` : "new"}
            editingTask={editingTask}
            submitting={submitting}
            serverFieldErrors={serverFieldErrors}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => {
              setEditingTask(null);
              setServerFieldErrors({});
            }}
          />
        </div>

        <div className="space-y-4 lg:col-span-8">
          {/* Search & Filters Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Status filter">
                {STATUS_FILTER_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setStatusFilter(option.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      statusFilter === option.value
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor="priority-filter">
                  Filter by priority
                </label>
                <select
                  id="priority-filter"
                  value={priorityFilter}
                  onChange={(e) =>
                    setPriorityFilter(e.target.value as FilterPriority)
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500"
                >
                  <option value="all">All Priorities</option>
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      Priority: {p[0].toUpperCase() + p.slice(1)}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={refreshFromServer}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Refresh
                </button>
              </div>
            </div>

            <div className="mt-3">
              <label className="sr-only" htmlFor="task-search">
                Search tasks
              </label>
              <input
                id="task-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks by title, description, or category..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <TaskList
            tasks={filteredTasks}
            busyTaskId={busyTaskId}
            onStatusChange={handleStatusChange}
            onEdit={(task) => {
              setEditingTask(task);
              setServerFieldErrors({});
            }}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
}
