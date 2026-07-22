"use client";

import { taskApi } from "../../api/task.api";
import {
  taskFiltersSchema,
  taskPaginationSchema,
} from "../../schemas/task.schema";
import type { TaskFilters, TaskPagination } from "../../types/task.types";

const listTaskPageAction = (
  filters: TaskFilters,
  pagination: TaskPagination,
  signal?: AbortSignal,
) =>
  taskApi.listPage(
    taskFiltersSchema.parse(filters),
    taskPaginationSchema.parse(pagination),
    signal,
  );

export { listTaskPageAction };
