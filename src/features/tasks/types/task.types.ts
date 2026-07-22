import type {
  TaskCreateInput,
  TaskFilters,
  TaskPriority,
  TaskUpdateInput,
} from "../schemas/task.schema";

interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
}

interface TaskApiErrorResponse {
  code: string;
  message: string;
  issues?: unknown;
}

export type {
  Task,
  TaskApiErrorResponse,
  TaskCreateInput,
  TaskFilters,
  TaskPriority,
  TaskUpdateInput,
};
