import "server-only";

import type { Task as PrismaTask } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import type {
  Task,
  TaskCreateInput,
  TaskFilters,
  TaskUpdateInput,
} from "../types/task.types";

const toTaskDto = (task: PrismaTask): Task => ({
  ...task,
  createdAt: task.createdAt.toISOString(),
});

const taskService = {
  async list(filters: TaskFilters): Promise<Task[]> {
    const tasks = await prisma.task.findMany({
      where: {
        ...(filters.completed === undefined
          ? {}
          : { completed: filters.completed }),
        ...(filters.priority === undefined
          ? {}
          : { priority: filters.priority }),
      },
      orderBy: { createdAt: "desc" },
    });

    return tasks.map(toTaskDto);
  },

  async get(id: number): Promise<Task | null> {
    const task = await prisma.task.findUnique({ where: { id } });
    return task ? toTaskDto(task) : null;
  },

  async create(input: TaskCreateInput): Promise<Task> {
    const task = await prisma.task.create({
      data: {
        ...input,
        description: input.description ?? null,
      },
    });

    return toTaskDto(task);
  },

  async update(id: number, input: TaskUpdateInput): Promise<Task | null> {
    const result = await prisma.task.updateMany({
      where: { id },
      data: input,
    });

    if (result.count === 0) return null;

    const task = await prisma.task.findUnique({ where: { id } });
    return task ? toTaskDto(task) : null;
  },

  async delete(id: number): Promise<boolean> {
    const result = await prisma.task.deleteMany({ where: { id } });
    return result.count > 0;
  },
};

export { taskService };
