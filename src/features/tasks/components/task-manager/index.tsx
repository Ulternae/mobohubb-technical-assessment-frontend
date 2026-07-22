"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Check,
  Circle,
  Filter,
  ListTodo,
  LoaderCircle,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { taskFormSchema, type TaskPriority } from "../../schemas/task.schema";
import type { Task } from "../../types/task.types";

type StatusFilter = "all" | "pending" | "completed";
type PriorityFilter = "all" | TaskPriority;
type SheetMode = "create" | "edit";

interface TaskFormValues {
  title: string;
  description: string;
  priority: TaskPriority;
}

const EMPTY_FORM: TaskFormValues = {
  title: "",
  description: "",
  priority: "medium",
};

const priorityClasses: Record<TaskPriority, string> = {
  low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  high: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

const parseResponse = async <T,>(response: Response): Promise<T> => {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string"
        ? payload.message
        : "Request failed";
    throw new Error(message);
  }

  return payload as T;
};

const TaskManager = () => {
  const locale = useLocale();
  const tCommon = useTranslations("common");
  const tTasks = useTranslations("tasks");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<SheetMode>("create");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [form, setForm] = useState<TaskFormValues>(EMPTY_FORM);
  const priorityLabels: Record<TaskPriority, string> = {
    low: tCommon("fields.priorityLow"),
    medium: tCommon("fields.priorityMedium"),
    high: tCommon("fields.priorityHigh"),
  };

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/tasks", { cache: "no-store" });
      setTasks(await parseResponse<Task[]>(response));
    } catch {
      setLoadError(tTasks("loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [tTasks]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const visibleTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "completed" && task.completed) ||
          (statusFilter === "pending" && !task.completed);
        const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;

        return matchesStatus && matchesPriority;
      }),
    [priorityFilter, statusFilter, tasks],
  );

  const resetSheet = () => {
    setSheetOpen(false);
    setSelectedTask(null);
    setConfirmDelete(false);
    setFormError(null);
    setForm(EMPTY_FORM);
  };

  const openCreateSheet = () => {
    setSheetMode("create");
    setSelectedTask(null);
    setConfirmDelete(false);
    setFormError(null);
    setForm(EMPTY_FORM);
    setSheetOpen(true);
  };

  const openEditSheet = (task: Task) => {
    setSheetMode("edit");
    setSelectedTask(task);
    setConfirmDelete(false);
    setFormError(null);
    setForm({
      title: task.title,
      description: task.description ?? "",
      priority: task.priority,
    });
    setSheetOpen(true);
  };

  const updateForm = (field: keyof TaskFormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value } as TaskFormValues));
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = taskFormSchema.safeParse({
      title: form.title,
      description: form.description || undefined,
      priority: form.priority,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message === "required" ? tTasks("titleRequired") : tTasks("invalidForm"));
      return;
    }

    setIsSaving(true);
    setFormError(null);

    try {
      const isEditing = sheetMode === "edit" && selectedTask !== null;
      const response = await fetch(isEditing ? `/api/tasks/${selectedTask?.id}` : "/api/tasks", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const savedTask = await parseResponse<Task>(response);

      setTasks((current) =>
        isEditing ? current.map((task) => (task.id === savedTask.id ? savedTask : task)) : [savedTask, ...current],
      );
      resetSheet();
    } catch {
      setFormError(sheetMode === "edit" ? tTasks("updateError") : tTasks("createError"));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCompleted = async (task: Task) => {
    setBusyTaskId(task.id);
    setLoadError(null);

    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });
      const updatedTask = await parseResponse<Task>(response);
      setTasks((current) => current.map((item) => (item.id === updatedTask.id ? updatedTask : item)));
    } catch {
      setLoadError(tTasks("updateError"));
    } finally {
      setBusyTaskId(null);
    }
  };

  const deleteTask = async () => {
    if (!selectedTask) return;

    setIsDeleting(true);
    setFormError(null);

    try {
      const response = await fetch(`/api/tasks/${selectedTask.id}`, { method: "DELETE" });
      await parseResponse<null>(response);
      setTasks((current) => current.filter((task) => task.id !== selectedTask.id));
      resetSheet();
    } catch {
      setFormError(tTasks("deleteError"));
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

  return (
    <main className="w-full max-w-5xl py-4 md:py-8">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-2xl flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <ListTodo className="size-4" aria-hidden="true" />
              <span>{tTasks("eyebrow")}</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{tTasks("title")}</h1>
            <p className="text-sm text-muted-foreground">{tTasks("subtitle")}</p>
          </div>

          <Button onClick={openCreateSheet} className="self-start md:self-auto">
            <Plus aria-hidden="true" />
            {tCommon("actions.newTask")}
          </Button>
        </header>

        <Card size="sm">
          <CardHeader className="border-b py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Filter className="size-4 text-muted-foreground" aria-hidden="true" />
                <CardTitle className="text-sm">{tTasks("filterLabel")}</CardTitle>
              </div>
              <CardDescription>{tTasks("taskCount", { count: visibleTasks.length })}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label={tTasks("filterLabel")}>
              {(["all", "pending", "completed"] as const).map((filter) => (
                <Button
                  key={filter}
                  size="sm"
                  variant={statusFilter === filter ? "default" : "outline"}
                  onClick={() => setStatusFilter(filter)}
                >
                  {tTasks(filter)}
                </Button>
              ))}
            </div>

            <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter((value ?? "all") as PriorityFilter)}>
              <SelectTrigger className="w-full sm:w-40" aria-label={tCommon("fields.priority")}>
                <SelectValue placeholder={tCommon("fields.priority")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{tTasks("allPriorities")}</SelectItem>
                {(["low", "medium", "high"] as const).map((priority) => (
                  <SelectItem key={priority} value={priority}>
                    {priorityLabels[priority]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {loadError && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">
            <span>{loadError}</span>
            <Button variant="ghost" size="sm" onClick={() => void loadTasks()}>
              <RotateCcw aria-hidden="true" />
              {tCommon("retry")}
            </Button>
          </div>
        )}

        {isLoading ? (
          <div className="flex min-h-48 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
            <LoaderCircle className="mr-2 size-4 animate-spin" aria-hidden="true" />
            {tCommon("loading")}
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 text-center">
            <Circle className="mb-3 size-8 text-muted-foreground/50" aria-hidden="true" />
            <p className="font-medium">{tTasks("empty")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{tTasks("emptyHint")}</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {visibleTasks.map((task) => (
              <Card key={task.id} size="sm" className={cn("transition-colors", task.completed && "bg-muted/40")}>
                <CardContent className="flex flex-col gap-3 py-3 sm:flex-row sm:items-start">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className={cn("mt-0.5 shrink-0 rounded-full", task.completed && "text-primary")}
                    onClick={() => void toggleCompleted(task)}
                    disabled={busyTaskId === task.id}
                    aria-label={task.completed ? tCommon("actions.markPending") : tCommon("actions.markComplete")}
                  >
                    {busyTaskId === task.id ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : task.completed ? <Check aria-hidden="true" /> : <Circle aria-hidden="true" />}
                  </Button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className={cn("font-medium", task.completed && "text-muted-foreground line-through")}>{task.title}</h2>
                      <Badge variant="outline" className={priorityClasses[task.priority]}>
                        {priorityLabels[task.priority]}
                      </Badge>
                    </div>
                    {task.description && <p className="mt-1 text-sm text-muted-foreground">{task.description}</p>}
                    <p className="mt-2 text-xs text-muted-foreground">{tTasks("created", { date: formatDate(task.createdAt) })}</p>
                  </div>

                  <Button variant="ghost" size="icon-sm" onClick={() => openEditSheet(task)} aria-label={tTasks("editTask")}>
                    <Pencil aria-hidden="true" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Sheet open={sheetOpen} onOpenChange={(open) => (open ? setSheetOpen(true) : resetSheet())}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{sheetMode === "edit" ? tTasks("editTask") : tCommon("actions.createTask")}</SheetTitle>
            <SheetDescription>{tTasks("sheetDescription")}</SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="task-title" className="text-sm font-medium">{tCommon("fields.title")}</label>
                <Input
                  id="task-title"
                  value={form.title}
                  onChange={(event) => updateForm("title", event.target.value)}
                  placeholder={tCommon("fields.titlePlaceholder")}
                  maxLength={160}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="task-description" className="text-sm font-medium">{tCommon("fields.description")}</label>
                <Textarea
                  id="task-description"
                  value={form.description}
                  onChange={(event) => updateForm("description", event.target.value)}
                  placeholder={tCommon("fields.descriptionPlaceholder")}
                  maxLength={1000}
                  rows={5}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="task-priority" className="text-sm font-medium">{tCommon("fields.priority")}</label>
                <select
                  id="task-priority"
                  value={form.priority}
                  onChange={(event) => updateForm("priority", event.target.value)}
                  className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                >
                  {(["low", "medium", "high"] as const).map((priority) => (
                    <option key={priority} value={priority}>{priorityLabels[priority]}</option>
                  ))}
                </select>
              </div>

              {formError && <p className="text-sm text-destructive" role="alert">{formError}</p>}

              {sheetMode === "edit" && selectedTask && (
                <div className="mt-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                  {confirmDelete ? (
                    <div className="flex flex-col gap-3">
                      <p className="text-sm font-medium">{tCommon("actions.deleteConfirm")}</p>
                      <div className="flex gap-2">
                        <Button type="button" variant="destructive" size="sm" onClick={() => void deleteTask()} disabled={isDeleting}>
                          {isDeleting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Trash2 aria-hidden="true" />}
                          {tCommon("actions.deleteTask")}
                        </Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(false)} disabled={isDeleting}>
                          {tCommon("actions.cancel")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setConfirmDelete(true)}>
                      <Trash2 aria-hidden="true" />
                      {tCommon("actions.deleteTask")}
                    </Button>
                  )}
                </div>
              )}
            </div>

            <SheetFooter className="border-t">
              <Button type="button" variant="outline" onClick={resetSheet} disabled={isSaving || isDeleting}>
                {tCommon("actions.cancel")}
              </Button>
              <Button type="submit" disabled={isSaving || isDeleting}>
                {isSaving && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                {isSaving ? tCommon("actions.saving") : sheetMode === "edit" ? tTasks("saveChanges") : tCommon("actions.create")}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </main>
  );
};

export { TaskManager };
