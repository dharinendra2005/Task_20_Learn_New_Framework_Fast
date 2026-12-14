import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "../../../../lib/api-helpers.ts";
import {
  deleteTask,
  getTaskById,
  updateTask,
} from "../../../../lib/task-store.ts";
import { validateUpdateTaskInput } from "../../../../lib/validation.ts";

type TaskRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: TaskRouteContext) {
  try {
    const { id } = await context.params;
    const task = await getTaskById(id);
    if (!task) {
      return NextResponse.json(
        { error: `Task with id "${id}" was not found.` },
        { status: 404 },
      );
    }
    return NextResponse.json({ task });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: TaskRouteContext) {
  try {
    const { id } = await context.params;
    const parsed = await parseJsonBody(request);
    if (!parsed.ok) {
      return parsed.response;
    }

    const validation = validateUpdateTaskInput(parsed.data);
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.error, details: validation.details },
        { status: 400 },
      );
    }

    const updated = await updateTask(id, validation.data);
    if (!updated) {
      return NextResponse.json(
        { error: `Task with id "${id}" was not found.` },
        { status: 404 },
      );
    }

    return NextResponse.json({
      task: updated,
      message: "Task updated successfully.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: TaskRouteContext) {
  try {
    const { id } = await context.params;
    const removed = await deleteTask(id);
    if (!removed) {
      return NextResponse.json(
        { error: `Task with id "${id}" was not found.` },
        { status: 404 },
      );
    }

    return NextResponse.json({
      deletedId: removed.id,
      message: `Task "${removed.title}" deleted successfully.`,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
