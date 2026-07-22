import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { TaskPriority } from "@/generated/prisma/enums";
import { getPrisma } from "@/lib/db/prisma";
import { getServerSession } from "@/lib/auth/session";

const taskInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1000).optional().nullable(),
  priority: z.enum([TaskPriority.low, TaskPriority.medium, TaskPriority.high]),
});

export async function GET(request: NextRequest) {
  if (!(await getServerSession())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const params = request.nextUrl.searchParams;
  const completed = params.get("completed");
  const priority = params.get("priority");

  if (completed !== null && completed !== "true" && completed !== "false") {
    return NextResponse.json({ message: "completed must be true or false" }, { status: 400 });
  }

  if (priority !== null && !Object.values(TaskPriority).includes(priority as TaskPriority)) {
    return NextResponse.json({ message: "Invalid task priority" }, { status: 400 });
  }

  const where = {
    ...(completed === "true" || completed === "false" ? { completed: completed === "true" } : {}),
    ...(priority ? { priority: priority as TaskPriority } : {}),
  };

  const tasks = await getPrisma().task.findMany({ where, orderBy: { createdAt: "desc" } });
  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  if (!(await getServerSession())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = taskInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid task data", issues: parsed.error.issues }, { status: 400 });
  }

  const task = await getPrisma().task.create({
    data: { ...parsed.data, description: parsed.data.description || null },
  });
  return NextResponse.json(task, { status: 201 });
}
