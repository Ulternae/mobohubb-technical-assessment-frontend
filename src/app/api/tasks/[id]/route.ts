import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { TaskPriority } from "@/generated/prisma/enums";
import { getPrisma } from "@/lib/db/prisma";
import { getServerSession } from "@/lib/auth/session";

const taskUpdate = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  priority: z.enum([TaskPriority.low, TaskPriority.medium, TaskPriority.high]).optional(),
  completed: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, { message: "At least one field is required" });

type RouteContext = { params: Promise<{ id: string }> };

async function getId(context: RouteContext) {
  const { id } = await context.params;
  const parsedId = Number(id);
  return Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  if (!(await getServerSession())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const id = await getId(context);
  if (!id) return NextResponse.json({ message: "Invalid task id" }, { status: 400 });
  const task = await getPrisma().task.findUnique({ where: { id } });
  return task ? NextResponse.json(task) : NextResponse.json({ message: "Task not found" }, { status: 404 });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!(await getServerSession())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const id = await getId(context);
  if (!id) return NextResponse.json({ message: "Invalid task id" }, { status: 400 });

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = taskUpdate.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Invalid task data", issues: parsed.error.issues }, { status: 400 });

  try {
    const task = await getPrisma().task.update({ where: { id }, data: parsed.data });
    return NextResponse.json(task);
  } catch {
    return NextResponse.json({ message: "Task not found" }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  if (!(await getServerSession())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const id = await getId(context);
  if (!id) return NextResponse.json({ message: "Invalid task id" }, { status: 400 });
  try {
    await getPrisma().task.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ message: "Task not found" }, { status: 404 });
  }
}
