import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { TaskPriority } from "@/generated/prisma/enums";
import { getPrisma } from "@/lib/prisma";

const taskInput = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1000).optional().nullable(),
  priority: z.enum([TaskPriority.low, TaskPriority.medium, TaskPriority.high]),
});

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const completed = params.get("completed");
  const priority = params.get("priority");
  const where = {
    ...(completed === "true" || completed === "false" ? { completed: completed === "true" } : {}),
    ...(priority && Object.values(TaskPriority).includes(priority as (typeof TaskPriority)[keyof typeof TaskPriority])
      ? { priority: priority as (typeof TaskPriority)[keyof typeof TaskPriority] }
      : {}),
  };

  const tasks = await getPrisma().task.findMany({ where, orderBy: { createdAt: "desc" } });
  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const parsed = taskInput.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid task data", issues: parsed.error.issues }, { status: 400 });
  }

  const task = await getPrisma().task.create({
    data: { ...parsed.data, description: parsed.data.description || null },
  });
  return NextResponse.json(task, { status: 201 });
}
