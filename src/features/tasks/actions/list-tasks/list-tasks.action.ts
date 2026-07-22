"use client";

import { taskApi } from "../../api/task.api";
import { taskFiltersSchema } from "../../schemas/task.schema";
import type { TaskFilters } from "../../types/task.types";

const listTasksAction = (filters: TaskFilters = {}, signal?: AbortSignal) =>
  taskApi.list(taskFiltersSchema.parse(filters), signal);

export { listTasksAction };
