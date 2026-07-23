import type {
  Task,
  TaskApiErrorResponse,
  TaskCreateInput,
  TaskFilters,
  TaskPage,
  TaskPagination,
  TaskUpdateInput,
} from "../types/task.types";
import { TaskApiError } from "./task-api.error";

const request = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, init);

  if (response.status === 204) {
    return undefined as T;
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorPayload: TaskApiErrorResponse =
      payload &&
      typeof payload === "object" &&
      "code" in payload &&
      "message" in payload &&
      typeof payload.code === "string" &&
      typeof payload.message === "string"
        ? (payload as TaskApiErrorResponse)
        : {
            code: "UNKNOWN_ERROR",
            message: "The task request failed",
          };

    throw new TaskApiError(response.status, errorPayload);
  }

  return payload as T;
};

const buildTaskQuery = (filters: TaskFilters) => {
  const params = new URLSearchParams();

  if (filters.completed !== undefined) {
    params.set("completed", String(filters.completed));
  }

  if (filters.priority !== undefined) {
    params.set("priority", filters.priority);
  }

  if (filters.search !== undefined) {
    params.set("search", filters.search);
  }

  const query = params.toString();
  return query ? `?${query}` : "";
};

const buildTaskPageQuery = (
  filters: TaskFilters,
  pagination: TaskPagination,
) => {
  const params = new URLSearchParams(buildTaskQuery(filters).slice(1));
  params.set("page", String(pagination.page));
  params.set("pageSize", String(pagination.pageSize));
  return `?${params.toString()}`;
};

const taskApi = {
  list: (filters: TaskFilters = {}, signal?: AbortSignal) =>
    request<Task[]>(`/api/tasks${buildTaskQuery(filters)}`, {
      cache: "no-store",
      signal,
    }),

  listPage: (
    filters: TaskFilters,
    pagination: TaskPagination,
    signal?: AbortSignal,
  ) =>
    request<TaskPage>(
      `/api/tasks${buildTaskPageQuery(filters, pagination)}`,
      { cache: "no-store", signal },
    ),

  get: (id: number, signal?: AbortSignal) =>
    request<Task>(`/api/tasks/${id}`, { cache: "no-store", signal }),

  create: (input: TaskCreateInput) =>
    request<Task>("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }),

  update: (id: number, input: TaskUpdateInput) =>
    request<Task>(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }),

  delete: (id: number) =>
    request<void>(`/api/tasks/${id}`, { method: "DELETE" }),
};

export { taskApi };
