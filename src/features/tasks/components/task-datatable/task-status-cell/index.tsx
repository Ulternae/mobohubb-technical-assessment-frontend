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
import type { Task } from "../../../types/task.types";

type TaskStatus = "completed" | "pending";

interface TaskStatusCellProps {
  onUpdated: (task: Task) => void;
  statusLabels: Record<TaskStatus, string>;
  task: Task;
}

const TaskStatusCell = ({
  onUpdated,
  statusLabels,
  task,
}: TaskStatusCellProps) => {
  const tTasks = useTranslations("tasks");
  const [isSaving, setIsSaving] = useState(false);
  const status: TaskStatus = task.completed ? "completed" : "pending";

  const handleStatusChange = async (nextStatus: TaskStatus | null) => {
    if (!nextStatus || nextStatus === status || isSaving) return;

    const completed = nextStatus === "completed";
    setIsSaving(true);

    try {
      const updatedTask = await updateTaskAction(task.id, { completed });
      onUpdated(updatedTask);
      toast.success(
        tTasks(completed ? "completeSuccess" : "pendingSuccess"),
      );
    } catch {
      toast.error(tTasks("updateError"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Select
      value={status}
      onValueChange={(value) =>
        void handleStatusChange(value as TaskStatus | null)
      }
      disabled={isSaving}
    >
      <SelectTrigger
        aria-label={tTasks("status")}
        className={cn(
          "h-auto w-auto min-w-0 rounded-none border-0 bg-transparent p-0 text-xs font-medium shadow-none hover:bg-transparent dark:bg-transparent dark:hover:bg-transparent",
          task.completed
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-muted-foreground",
        )}
      >
        {isSaving ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : (
          <>
            <span
              className={cn(
                "size-1.5 rounded-full",
                task.completed ? "bg-emerald-500" : "bg-muted-foreground",
              )}
              aria-hidden="true"
            />
            <SelectValue>
              {(value: TaskStatus) => statusLabels[value]}
            </SelectValue>
          </>
        )}
      </SelectTrigger>
      <SelectContent
        side="bottom"
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className="p-1"
      >
        {(["pending", "completed"] as const).map((value) => (
          <SelectItem key={value} value={value}>
            {statusLabels[value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { TaskStatusCell };
export type { TaskStatus, TaskStatusCellProps };
