"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { updateTaskAction } from "../../../actions/update-task/update-task.action";
import type { Task, TaskPriority } from "../../../types/task.types";

interface TaskPriorityCellProps {
  onUpdated: (task: Task) => void;
  priorityLabels: Record<TaskPriority, string>;
  task: Task;
}

const priorityClasses: Record<TaskPriority, string> = {
  low: "text-emerald-700 dark:text-emerald-300",
  medium: "text-amber-700 dark:text-amber-300",
  high: "text-rose-700 dark:text-rose-300",
};

const TaskPriorityCell = ({
  onUpdated,
  priorityLabels,
  task,
}: TaskPriorityCellProps) => {
  const tCommon = useTranslations("common");
  const tTasks = useTranslations("tasks");
  const [isSaving, setIsSaving] = useState(false);

  const handlePriorityChange = async (priority: TaskPriority | null) => {
    if (!priority || priority === task.priority || isSaving) return;

    setIsSaving(true);

    try {
      const updatedTask = await updateTaskAction(task.id, { priority });
      onUpdated(updatedTask);
      toast.success(tTasks("updateSuccess"));
    } catch {
      toast.error(tTasks("updateError"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Select
      value={task.priority}
      onValueChange={(value) =>
        void handlePriorityChange(value as TaskPriority | null)
      }
      disabled={isSaving}
    >
      <SelectTrigger
        aria-label={tCommon("fields.priority")}
        className={cn(
          "h-auto w-auto min-w-0 rounded-none border-0 bg-transparent p-0 text-xs font-medium shadow-none hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent",
          priorityClasses[task.priority],
        )}
      >
        {isSaving ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : (
          <SelectValue>
            {(value: TaskPriority) => priorityLabels[value]}
          </SelectValue>
        )}
      </SelectTrigger>
      <SelectContent
        side="bottom"
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className="p-1"
      >
        {(["low", "medium", "high"] as const).map((priority) => (
          <SelectItem key={priority} value={priority}>
            {priorityLabels[priority]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { TaskPriorityCell };
export type { TaskPriorityCellProps };
