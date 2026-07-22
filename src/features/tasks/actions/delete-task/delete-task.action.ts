"use client";

import { taskApi } from "../../api/task.api";
import { taskIdSchema } from "../../schemas/task.schema";

const deleteTaskAction = (id: number) =>
  taskApi.delete(taskIdSchema.parse(id));

export { deleteTaskAction };
