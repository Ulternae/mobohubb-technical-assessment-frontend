"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ServerDataTable } from "@/components/ui/server-data-table";
import { listTaskPageAction } from "../../actions/list-task-page/list-task-page.action";
import type {
  Task,
  TaskFilters as TaskFiltersValue,
  TaskPriority,
} from "../../types/task.types";
import { getTaskDatatableColumns } from "./task-datatable.columns";

interface TaskDatatableProps {
  filters: TaskFiltersValue;
  onPageChange: (page: number) => void;
  page: number;
  refreshKey?: number;
}

const PAGE_SIZE = 10;

const TaskDatatable = ({
  filters,
  onPageChange,
  page,
  refreshKey = 0,
}: TaskDatatableProps) => {
  const locale = useLocale();
  const tCommon = useTranslations("common");
  const tTasks = useTranslations("tasks");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: PAGE_SIZE,
    totalItems: 0,
    totalPages: 1,
  });

  const priorityLabels = useMemo<Record<TaskPriority, string>>(
    () => ({
      low: tCommon("fields.priorityLow"),
      medium: tCommon("fields.priorityMedium"),
      high: tCommon("fields.priorityHigh"),
    }),
    [tCommon],
  );

  const loadTasks = useCallback(
    async (requestedPage: number, signal?: AbortSignal) => {
      try {
        const response = await listTaskPageAction(
          filters,
          { page: requestedPage, pageSize: PAGE_SIZE },
          signal,
        );

        setLoadError(null);
        setTasks(response.data);
        setPagination(response.pagination);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setLoadError(tTasks("loadError"));
      } finally {
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [filters, tTasks],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadTasks(page, controller.signal);
    return () => controller.abort();
  }, [loadTasks, page, refreshKey]);

  const handleDeleted = useCallback(() => {
    if (tasks.length === 1 && page > 1) {
      setIsLoading(true);
      setLoadError(null);
      onPageChange(page - 1);
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    void loadTasks(page);
  }, [loadTasks, onPageChange, page, tasks.length]);

  const handleUpdated = useCallback(
    (updatedTask: Task) => {
      const normalizedSearch = filters.search?.toLocaleLowerCase();
      const matchesSearch =
        normalizedSearch === undefined ||
        updatedTask.title.toLocaleLowerCase().includes(normalizedSearch) ||
        updatedTask.description
          ?.toLocaleLowerCase()
          .includes(normalizedSearch) === true;
      const matchesFilters =
        (filters.completed === undefined ||
          updatedTask.completed === filters.completed) &&
        (filters.priority === undefined ||
          updatedTask.priority === filters.priority) &&
        matchesSearch;

      if (matchesFilters) {
        setTasks((current) =>
          current.map((task) =>
            task.id === updatedTask.id ? updatedTask : task,
          ),
        );
        return;
      }

      setIsLoading(true);
      setLoadError(null);

      if (tasks.length === 1 && page > 1) {
        onPageChange(page - 1);
        return;
      }

      void loadTasks(page);
    },
    [filters, loadTasks, onPageChange, page, tasks.length],
  );

  const handlePageChange = (nextPage: number) => {
    setIsLoading(true);
    setLoadError(null);
    onPageChange(nextPage);
  };

  const handleRetry = () => {
    setIsLoading(true);
    setLoadError(null);
    void loadTasks(page);
  };

  const formatDate = useCallback(
    (value: string) =>
      new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(value)),
    [locale],
  );

  const columns = useMemo(
    () =>
      getTaskDatatableColumns({
        titleLabel: tCommon("fields.title"),
        descriptionLabel: tCommon("fields.description"),
        noDescriptionLabel: tTasks("noDescription"),
        priorityLabel: tCommon("fields.priority"),
        statusLabel: tTasks("status"),
        createdLabel: tTasks("createdAt"),
        priorityLabels,
        statusLabels: {
          completed: tTasks("completed"),
          pending: tTasks("pending"),
        },
        formatDate,
        onDeleted: handleDeleted,
        onUpdated: handleUpdated,
      }),
    [formatDate, handleDeleted, handleUpdated, priorityLabels, tCommon, tTasks],
  );

  return (
    <section
      className="flex min-w-0 max-w-full flex-col gap-4"
      aria-label={tTasks("title")}
    >
      {loadError && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          role="alert"
        >
          <span>{loadError}</span>
          <Button variant="ghost" size="sm" onClick={handleRetry}>
            <RotateCcw aria-hidden="true" />
            {tCommon("retry")}
          </Button>
        </div>
      )}

      <Card size="sm" className="min-w-0 max-w-full overflow-hidden ">
        <CardContent className="px-2 py-2">
          <ServerDataTable
            columns={columns}
            data={tasks}
            emptyMessage={tTasks("empty")}
            pagination={pagination}
            isLoading={isLoading}
            onPageChange={handlePageChange}
          />
        </CardContent>
      </Card>
    </section>
  );
};

export { TaskDatatable };
export type { TaskDatatableProps };
