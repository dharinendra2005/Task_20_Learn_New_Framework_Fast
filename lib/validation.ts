import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type CreateTaskInput,
  type TaskPriority,
  type TaskStatus,
  type UpdateTaskInput,
} from "./types.ts";

export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 500;
export const CATEGORY_MAX_LENGTH = 30;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; details: Record<string, string> };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function validateTitle(
  raw: unknown,
  details: Record<string, string>,
): string | undefined {
  if (typeof raw !== "string") {
    details.title = "Task title is required and must be text.";
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed.length < TITLE_MIN_LENGTH) {
    details.title = `Task title must be at least ${TITLE_MIN_LENGTH} characters long.`;
    return undefined;
  }
  if (trimmed.length > TITLE_MAX_LENGTH) {
    details.title = `Task title cannot exceed ${TITLE_MAX_LENGTH} characters.`;
    return undefined;
  }
  return trimmed;
}

function validateDescription(
  raw: unknown,
  details: Record<string, string>,
): string | undefined {
  if (raw === undefined || raw === null) {
    return "";
  }
  if (typeof raw !== "string") {
    details.description = "Description must be text.";
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed.length > DESCRIPTION_MAX_LENGTH) {
    details.description = `Description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters.`;
    return undefined;
  }
  return trimmed;
}

function validateCategory(
  raw: unknown,
  details: Record<string, string>,
): string | undefined {
  if (raw === undefined || raw === null) {
    return "General";
  }
  if (typeof raw !== "string") {
    details.category = "Category must be text.";
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return "General";
  }
  if (trimmed.length > CATEGORY_MAX_LENGTH) {
    details.category = `Category cannot exceed ${CATEGORY_MAX_LENGTH} characters.`;
    return undefined;
  }
  return trimmed;
}

function validatePriority(
  raw: unknown,
  details: Record<string, string>,
): TaskPriority | undefined {
  if (raw === undefined) {
    return "medium";
  }
  if (
    typeof raw !== "string" ||
    !TASK_PRIORITIES.includes(raw as TaskPriority)
  ) {
    details.priority = `Priority must be one of: ${TASK_PRIORITIES.join(", ")}.`;
    return undefined;
  }
  return raw as TaskPriority;
}

function validateStatus(
  raw: unknown,
  details: Record<string, string>,
): TaskStatus | undefined {
  if (raw === undefined) {
    return "pending";
  }
  if (typeof raw !== "string" || !TASK_STATUSES.includes(raw as TaskStatus)) {
    details.status = `Status must be one of: ${TASK_STATUSES.join(", ")}.`;
    return undefined;
  }
  return raw as TaskStatus;
}

function validateDueDate(
  raw: unknown,
  details: Record<string, string>,
): string | null | undefined {
  if (raw === undefined || raw === null || raw === "") {
    return null;
  }
  if (typeof raw !== "string") {
    details.dueDate = "Due date must be a string in YYYY-MM-DD format.";
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (!isValidCalendarDate(trimmed)) {
    details.dueDate = "Due date must be a valid calendar date (YYYY-MM-DD).";
    return undefined;
  }
  return trimmed;
}

/**
 * Validates and normalizes a payload for creating a new task.
 */
export function validateCreateTaskInput(
  payload: unknown,
): ValidationResult<Required<CreateTaskInput>> {
  if (!isRecord(payload)) {
    return {
      ok: false,
      error: "Request body must be a JSON object.",
      details: { body: "Expected a JSON object with task fields." },
    };
  }

  const details: Record<string, string> = {};
  const title = validateTitle(payload.title, details);
  const description = validateDescription(payload.description, details);
  const priority = validatePriority(payload.priority, details);
  const status = validateStatus(payload.status, details);
  const category = validateCategory(payload.category, details);
  const dueDate = validateDueDate(payload.dueDate, details);

  if (Object.keys(details).length > 0 || title === undefined) {
    return {
      ok: false,
      error: "Validation failed. Please check the highlighted fields.",
      details,
    };
  }

  return {
    ok: true,
    data: {
      title,
      description: description ?? "",
      priority: priority ?? "medium",
      status: status ?? "pending",
      category: category ?? "General",
      dueDate: dueDate ?? null,
    },
  };
}

/**
 * Validates and normalizes a partial payload for updating an existing task.
 */
export function validateUpdateTaskInput(
  payload: unknown,
): ValidationResult<UpdateTaskInput> {
  if (!isRecord(payload)) {
    return {
      ok: false,
      error: "Request body must be a JSON object.",
      details: { body: "Expected a JSON object with fields to update." },
    };
  }

  const updatableKeys = [
    "title",
    "description",
    "priority",
    "status",
    "category",
    "dueDate",
  ] as const;

  const hasAnyField = updatableKeys.some((key) =>
    Object.prototype.hasOwnProperty.call(payload, key),
  );

  if (!hasAnyField) {
    return {
      ok: false,
      error: "Provide at least one field to update.",
      details: {
        body: "Include at least one of: title, description, priority, status, category, dueDate.",
      },
    };
  }

  const details: Record<string, string> = {};
  const data: UpdateTaskInput = {};

  if (Object.prototype.hasOwnProperty.call(payload, "title")) {
    const title = validateTitle(payload.title, details);
    if (title !== undefined) data.title = title;
  }

  if (Object.prototype.hasOwnProperty.call(payload, "description")) {
    const description = validateDescription(payload.description, details);
    if (description !== undefined) data.description = description;
  }

  if (Object.prototype.hasOwnProperty.call(payload, "priority")) {
    const priority = validatePriority(payload.priority, details);
    if (priority !== undefined) data.priority = priority;
  }

  if (Object.prototype.hasOwnProperty.call(payload, "status")) {
    const status = validateStatus(payload.status, details);
    if (status !== undefined) data.status = status;
  }

  if (Object.prototype.hasOwnProperty.call(payload, "category")) {
    const category = validateCategory(payload.category, details);
    if (category !== undefined) data.category = category;
  }

  if (Object.prototype.hasOwnProperty.call(payload, "dueDate")) {
    const dueDate = validateDueDate(payload.dueDate, details);
    if (dueDate !== undefined) data.dueDate = dueDate;
  }

  if (Object.keys(details).length > 0) {
    return {
      ok: false,
      error: "Validation failed. Please check the highlighted fields.",
      details,
    };
  }

  return { ok: true, data };
}
