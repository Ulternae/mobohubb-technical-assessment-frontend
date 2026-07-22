"use client";

import { taskApi } from "../../api/task.api";
import { taskIdSchema } from "../../schemas/task.schema";

const getTaskAction = (id: number, signal?: AbortSignal) =>
  taskApi.get(taskIdSchema.parse(id), signal);

export { getTaskAction };
