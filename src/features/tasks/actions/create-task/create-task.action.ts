"use client";

import { taskApi } from "../../api/task.api";
import { taskCreateSchema } from "../../schemas/task.schema";
import type { TaskCreateInput } from "../../types/task.types";

const createTaskAction = (input: TaskCreateInput) =>
  taskApi.create(taskCreateSchema.parse(input));

export { createTaskAction };
