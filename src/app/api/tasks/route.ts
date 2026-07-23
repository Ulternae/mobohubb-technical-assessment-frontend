import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import {
  taskCreateSchema,
  taskFilterQuerySchema,
} from "@/features/tasks/schemas/task.schema";
import {
  taskErrorResponse,
  taskInternalErrorResponse,
} from "@/features/tasks/server/task-api.response";
import { taskService } from "@/features/tasks/server/task.service";

export async function GET(request: NextRequest) {
  if (!(await getServerSession())) {
    return taskErrorResponse(401, "UNAUTHORIZED", "Authentication required");
  }

  const filters = taskFilterQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );

  if (!filters.success) {
    return taskErrorResponse(
      400,
      "INVALID_FILTERS",
      "The task filters are invalid",
      filters.error.issues,
    );
  }

  try {
    const { completed, priority, search, page, pageSize } = filters.data;
    const taskFilters = { completed, priority, search };

    if (page !== undefined || pageSize !== undefined) {
      return NextResponse.json(
        await taskService.listPage(taskFilters, {
          page: page ?? 1,
          pageSize: pageSize ?? 10,
        }),
      );
    }

    return NextResponse.json(await taskService.list(taskFilters));
  } catch (error: unknown) {
    console.error("Failed to list tasks", error);
    return taskInternalErrorResponse();
  }
}

export async function POST(request: NextRequest) {
  if (!(await getServerSession())) {
    return taskErrorResponse(401, "UNAUTHORIZED", "Authentication required");
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return taskErrorResponse(400, "INVALID_JSON", "Invalid JSON body");
  }

  const input = taskCreateSchema.safeParse(body);

  if (!input.success) {
    return taskErrorResponse(
      400,
      "INVALID_TASK",
      "The task data is invalid",
      input.error.issues,
    );
  }

  try {
    return NextResponse.json(await taskService.create(input.data), {
      status: 201,
    });
  } catch (error: unknown) {
    console.error("Failed to create task", error);
    return taskInternalErrorResponse();
  }
}
