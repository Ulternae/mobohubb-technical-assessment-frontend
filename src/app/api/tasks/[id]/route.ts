import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import {
  taskIdSchema,
  taskUpdateSchema,
} from "@/features/tasks/schemas/task.schema";
import {
  taskErrorResponse,
  taskInternalErrorResponse,
} from "@/features/tasks/server/task-api.response";
import { taskService } from "@/features/tasks/server/task.service";

type RouteContext = { params: Promise<{ id: string }> };

const getTaskId = async (context: RouteContext) => {
  const { id } = await context.params;
  return taskIdSchema.safeParse(id);
};

export async function GET(_request: NextRequest, context: RouteContext) {
  if (!(await getServerSession())) {
    return taskErrorResponse(401, "UNAUTHORIZED", "Authentication required");
  }

  const id = await getTaskId(context);

  if (!id.success) {
    return taskErrorResponse(400, "INVALID_TASK_ID", "Invalid task id");
  }

  try {
    const task = await taskService.get(id.data);

    return task
      ? NextResponse.json(task)
      : taskErrorResponse(404, "TASK_NOT_FOUND", "Task not found");
  } catch (error: unknown) {
    console.error("Failed to get task", error);
    return taskInternalErrorResponse();
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!(await getServerSession())) {
    return taskErrorResponse(401, "UNAUTHORIZED", "Authentication required");
  }

  const id = await getTaskId(context);

  if (!id.success) {
    return taskErrorResponse(400, "INVALID_TASK_ID", "Invalid task id");
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return taskErrorResponse(400, "INVALID_JSON", "Invalid JSON body");
  }

  const input = taskUpdateSchema.safeParse(body);

  if (!input.success) {
    return taskErrorResponse(
      400,
      "INVALID_TASK",
      "The task data is invalid",
      input.error.issues,
    );
  }

  try {
    const task = await taskService.update(id.data, input.data);

    return task
      ? NextResponse.json(task)
      : taskErrorResponse(404, "TASK_NOT_FOUND", "Task not found");
  } catch (error: unknown) {
    console.error("Failed to update task", error);
    return taskInternalErrorResponse();
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  if (!(await getServerSession())) {
    return taskErrorResponse(401, "UNAUTHORIZED", "Authentication required");
  }

  const id = await getTaskId(context);

  if (!id.success) {
    return taskErrorResponse(400, "INVALID_TASK_ID", "Invalid task id");
  }

  try {
    return (await taskService.delete(id.data))
      ? new NextResponse(null, { status: 204 })
      : taskErrorResponse(404, "TASK_NOT_FOUND", "Task not found");
  } catch (error: unknown) {
    console.error("Failed to delete task", error);
    return taskInternalErrorResponse();
  }
}
