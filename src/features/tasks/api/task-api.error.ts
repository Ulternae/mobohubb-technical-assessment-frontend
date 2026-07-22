import type { TaskApiErrorResponse } from "../types/task.types";

class TaskApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly issues?: unknown;

  constructor(status: number, payload: TaskApiErrorResponse) {
    super(payload.message);
    this.name = "TaskApiError";
    this.code = payload.code;
    this.status = status;
    this.issues = payload.issues;
  }
}

export { TaskApiError };
