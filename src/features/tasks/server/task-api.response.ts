import "server-only";

import { NextResponse } from "next/server";
import type { TaskApiErrorResponse } from "../types/task.types";

const taskErrorResponse = (
  status: number,
  code: string,
  message: string,
  issues?: unknown,
) =>
  NextResponse.json<TaskApiErrorResponse>(
    { code, message, ...(issues === undefined ? {} : { issues }) },
    { status },
  );

const taskInternalErrorResponse = () =>
  taskErrorResponse(
    500,
    "INTERNAL_ERROR",
    "The task request could not be completed",
  );

export { taskErrorResponse, taskInternalErrorResponse };
