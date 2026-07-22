"use client";

import { taskApi } from "../../api/task.api";
import {
  taskIdSchema,
  taskUpdateSchema,
} from "../../schemas/task.schema";
import type { TaskUpdateInput } from "../../types/task.types";

const updateTaskAction = (id: number, input: TaskUpdateInput) =>
  taskApi.update(taskIdSchema.parse(id), taskUpdateSchema.parse(input));

export { updateTaskAction };
