"use client";

import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Task, TaskPriority } from "../../types/task.types";

interface TaskDetailSheetProps {
  onOpenChange: (open: boolean) => void;
  open: boolean;
  task: Task;
}

const TaskDetailSheet = ({
  onOpenChange,
  open,
  task,
}: TaskDetailSheetProps) => {
  const locale = useLocale();
  const tCommon = useTranslations("common");
  const tTasks = useTranslations("tasks");
  const priorityLabels: Record<TaskPriority, string> = {
    low: tCommon("fields.priorityLow"),
    medium: tCommon("fields.priorityMedium"),
    high: tCommon("fields.priorityHigh"),
  };
  const createdAt = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(task.createdAt));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="min-w-0 w-full overflow-x-hidden sm:max-w-md"
      >
        <SheetHeader className="min-w-0 border-b">
          <SheetTitle>{tTasks("detailTitle")}</SheetTitle>
          <SheetDescription>{tTasks("detailDescription")}</SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 overflow-x-hidden overflow-y-auto px-4 pb-6">
          <section className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {tCommon("fields.title")}
            </span>
            <h2 className="min-w-0 text-lg font-semibold leading-tight [overflow-wrap:anywhere]">
              {task.title}
            </h2>
          </section>

          <section className="grid min-w-0 grid-cols-2 gap-4">
            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {tCommon("fields.priority")}
              </span>
              <Badge variant="outline" className="w-fit">
                {priorityLabels[task.priority]}
              </Badge>
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {tTasks("status")}
              </span>
              <Badge variant={task.completed ? "default" : "secondary"} className="w-fit">
                {tTasks(task.completed ? "completed" : "pending")}
              </Badge>
            </div>
          </section>

          <section className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {tCommon("fields.description")}
            </span>
            <p className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-muted-foreground">
              {task.description || tTasks("noDescription")}
            </p>
          </section>

          <section className="flex min-w-0 flex-col gap-2 border-t pt-4">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {tTasks("createdAt")}
            </span>
            <time
              dateTime={task.createdAt}
              className="text-sm [overflow-wrap:anywhere]"
            >
              {createdAt}
            </time>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export { TaskDetailSheet };
export type { TaskDetailSheetProps };
