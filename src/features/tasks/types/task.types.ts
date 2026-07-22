import type {
  TaskCreateInput,
  TaskFilters,
  TaskPagination,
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

interface TaskPage {
  data: Task[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export type {
  Task,
  TaskApiErrorResponse,
  TaskCreateInput,
  TaskFilters,
  TaskPage,
  TaskPagination,
  TaskPriority,
  TaskUpdateInput,
};
