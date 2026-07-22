"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { createTaskAction } from "../../actions/create-task/create-task.action";
import { deleteTaskAction } from "../../actions/delete-task/delete-task.action";
import { updateTaskAction } from "../../actions/update-task/update-task.action";
import type { Task, TaskPriority } from "../../types/task.types";

interface TaskManagerSheetProps {
  children?: ReactElement;
  onCreated?: (task: Task) => void;
  onDeleted?: (taskId: number) => void;
  onOpenChange?: (open: boolean) => void;
  onUpdated?: (task: Task) => void;
  open?: boolean;
  showDelete?: boolean;
  task?: Task;
}

interface TaskFormValues {
  title: string;
  description: string;
  priority: TaskPriority;
}

const getInitialValues = (task?: Task): TaskFormValues => ({
  title: task?.title ?? "",
  description: task?.description ?? "",
  priority: task?.priority ?? "medium",
});

const TaskManagerSheet = ({
  children,
  onCreated,
  onDeleted,
  onOpenChange,
  onUpdated,
  open: controlledOpen,
  showDelete = true,
  task,
}: TaskManagerSheetProps) => {
  const tCommon = useTranslations("common");
  const tTasks = useTranslations("tasks");
  const [internalOpen, setInternalOpen] = useState(false);
  const [form, setForm] = useState(() => getInitialValues(task));
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isEditing = task !== undefined;
  const priorityLabels: Record<TaskPriority, string> = {
    low: tCommon("fields.priorityLow"),
    medium: tCommon("fields.priorityMedium"),
    high: tCommon("fields.priorityHigh"),
  };

  const resetState = () => {
    setForm(getInitialValues(task));
    setFormError(null);
    setConfirmDelete(false);
  };

  const open = controlledOpen ?? internalOpen;

  const setOpen = (nextOpen: boolean) => {
    if (!nextOpen) resetState();
    if (controlledOpen === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) resetState();
    setOpen(nextOpen);
  };

  const updateField = (
    field: keyof TaskFormValues,
    value: TaskFormValues[keyof TaskFormValues],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setFormError(null);

    try {
      const input = {
        title: form.title,
        description: form.description,
        priority: form.priority,
      };

      if (task) {
        const updatedTask = await updateTaskAction(task.id, input);
        onUpdated?.(updatedTask);
        toast.success(tTasks("updateSuccess"));
      } else {
        const createdTask = await createTaskAction(input);
        onCreated?.(createdTask);
        toast.success(tTasks("createSuccess"));
      }

      setOpen(false);
    } catch {
      const message = tTasks(isEditing ? "updateError" : "createError");
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!task) return;

    setIsDeleting(true);
    setFormError(null);

    try {
      await deleteTaskAction(task.id);
      onDeleted?.(task.id);
      toast.success(tTasks("deleteSuccess"));
      setOpen(false);
    } catch {
      const message = tTasks("deleteError");
      setFormError(message);
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const pending = isSaving || isDeleting;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      {children && <SheetTrigger render={children} />}

      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {isEditing ? tTasks("editTask") : tCommon("actions.createTask")}
          </SheetTitle>
          <SheetDescription>{tTasks("sheetDescription")}</SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`task-title-${task?.id ?? "new"}`}
                className="text-sm font-medium"
              >
                {tCommon("fields.title")}
              </label>
              <Input
                id={`task-title-${task?.id ?? "new"}`}
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                placeholder={tCommon("fields.titlePlaceholder")}
                maxLength={160}
                disabled={pending}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`task-description-${task?.id ?? "new"}`}
                className="text-sm font-medium"
              >
                {tCommon("fields.description")}
              </label>
              <Textarea
                id={`task-description-${task?.id ?? "new"}`}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder={tCommon("fields.descriptionPlaceholder")}
                maxLength={1000}
                disabled={pending}
                rows={5}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`task-priority-${task?.id ?? "new"}`}
                className="text-sm font-medium"
              >
                {tCommon("fields.priority")}
              </label>
              <Select
                value={form.priority}
                onValueChange={(value) =>
                  value && updateField("priority", value as TaskPriority)
                }
                disabled={pending}
              >
                <SelectTrigger
                  id={`task-priority-${task?.id ?? "new"}`}
                  className="w-full"
                >
                  <SelectValue>
                    {(value: TaskPriority) => priorityLabels[value]}
                  </SelectValue>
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
            </div>

            {formError && (
              <p className="text-sm text-destructive" role="alert">
                {formError}
              </p>
            )}

            {task && showDelete && (
              <div className="mt-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                {confirmDelete ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-sm font-medium">
                      {tCommon("actions.deleteConfirm")}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => void handleDelete()}
                        disabled={pending}
                      >
                        {isDeleting ? (
                          <LoaderCircle
                            className="animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Trash2 aria-hidden="true" />
                        )}
                        {tCommon("actions.deleteTask")}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDelete(false)}
                        disabled={pending}
                      >
                        {tCommon("actions.cancel")}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setConfirmDelete(true)}
                    disabled={pending}
                  >
                    <Trash2 aria-hidden="true" />
                    {tCommon("actions.deleteTask")}
                  </Button>
                )}
              </div>
            )}
          </div>

          <SheetFooter className="border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              {tCommon("actions.cancel")}
            </Button>
            <Button type="submit" disabled={pending}>
              {isSaving && (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              )}
              {isSaving
                ? tCommon("actions.saving")
                : isEditing
                  ? tTasks("saveChanges")
                  : tCommon("actions.create")}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export { TaskManagerSheet };
export type { TaskManagerSheetProps };
