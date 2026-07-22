"use client";

import { ListTodo, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { TaskManagerSheet } from "../task-manager-sheet";
import type { Task } from "../../types/task.types";

interface TaskManagerHeaderProps {
  onCreated?: (task: Task) => void;
}

const TaskManagerHeader = ({ onCreated }: TaskManagerHeaderProps) => {
  const tCommon = useTranslations("common");
  const tTasks = useTranslations("tasks");

  return (
    <header className="flex min-w-0 flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
      <section className="flex min-w-0 flex-col gap-4">
        <div className="flex max-w-2xl flex-col">
          <div className="flex items-center gap-1 text-xs font-semibold uppercase text-primary">
            <ListTodo className="size-4" aria-hidden="true" />
            <span>{tTasks("eyebrow")}</span>
          </div>
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold leading-tight tracking-tight text-balance break-words md:text-3xl">
            {tTasks("title")}
          </h1>
          <p className="text-sm text-muted-foreground leading-tight">
            {tTasks("subtitle")}
          </p>
        </div>
      </section>

      <TaskManagerSheet onCreated={onCreated}>
        <Button className="shrink-0 self-start md:self-auto">
          <Plus aria-hidden="true" />
          {tCommon("actions.newTask")}
        </Button>
      </TaskManagerSheet>
    </header>
  );
};

export { TaskManagerHeader };
export type { TaskManagerHeaderProps };
