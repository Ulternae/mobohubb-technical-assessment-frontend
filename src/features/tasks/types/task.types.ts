import type { TaskPriority } from "../schemas/task.schema";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
}
