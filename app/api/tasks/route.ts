import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "../../../lib/api-helpers.ts";
import {
  computeTaskStats,
  createTask,
  listTasks,
} from "../../../lib/task-store.ts";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriority,
  type TaskStatus,
} from "../../../lib/types.ts";
import { validateCreateTaskInput } from "../../../lib/validation.ts";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    const priorityParam = searchParams.get("priority");
    const queryParam = searchParams.get("q")?.trim().toLowerCase() ?? "";

    if (
      statusParam &&
      statusParam !== "all" &&
      !TASK_STATUSES.includes(statusParam as TaskStatus)
    ) {
      return NextResponse.json(
        {
          error: `Invalid status filter. Allowed values: all, ${TASK_STATUSES.join(", ")}.`,
        },
        { status: 400 },
      );
    }

    if (
      priorityParam &&
      priorityParam !== "all" &&
      !TASK_PRIORITIES.includes(priorityParam as TaskPriority)
    ) {
      return NextResponse.json(
        {
          error: `Invalid priority filter. Allowed values: all, ${TASK_PRIORITIES.join(", ")}.`,
        },
        { status: 400 },
      );
    }

    const allTasks = await listTasks();
    const stats = computeTaskStats(allTasks);

    const filtered = allTasks.filter((task) => {
      if (statusParam && statusParam !== "all" && task.status !== statusParam) {
        return false;
      }
      if (
        priorityParam &&
        priorityParam !== "all" &&
        task.priority !== priorityParam
      ) {
        return false;
      }
      if (queryParam) {
        const haystack =
          `${task.title} ${task.description} ${task.category}`.toLowerCase();
        if (!haystack.includes(queryParam)) {
          return false;
        }
      }
      return true;
    });

    return NextResponse.json({ tasks: filtered, stats });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = await parseJsonBody(request);
    if (!parsed.ok) {
      return parsed.response;
    }

    const validation = validateCreateTaskInput(parsed.data);
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.error, details: validation.details },
        { status: 400 },
      );
    }

    const task = await createTask(validation.data);
    return NextResponse.json(
      { task, message: "Task created successfully." },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
