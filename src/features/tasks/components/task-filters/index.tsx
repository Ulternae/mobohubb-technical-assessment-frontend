"use client";

import { useEffect, useRef } from "react";
import { RotateCcw, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  TaskFilters as TaskFiltersValue,
  TaskPriority,
} from "../../types/task.types";

type TaskStatusFilter = "all" | "completed" | "pending";
type TaskPriorityFilter = "all" | TaskPriority;

interface TaskFiltersProps {
  filters: TaskFiltersValue;
  onChange: (filters: TaskFiltersValue) => void;
}

const TaskFilters = ({ filters, onChange }: TaskFiltersProps) => {
  const tCommon = useTranslations("common");
  const tTasks = useTranslations("tasks");
  const status: TaskStatusFilter =
    filters.completed === undefined
      ? "all"
      : filters.completed
        ? "completed"
        : "pending";
  const priority: TaskPriorityFilter = filters.priority ?? "all";
  const hasFilters =
    filters.completed !== undefined ||
    filters.priority !== undefined ||
    filters.search !== undefined;
  const priorityLabels: Record<TaskPriority, string> = {
    low: tCommon("fields.priorityLow"),
    medium: tCommon("fields.priorityMedium"),
    high: tCommon("fields.priorityHigh"),
  };
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  useEffect(
    () => () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    },
    [],
  );

  const changeSearch = (value: string) => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    searchTimeoutRef.current = setTimeout(() => {
      onChange({
        ...filtersRef.current,
        search: value || undefined,
      });
    }, 300);
  };

  const changeStatus = (value: TaskStatusFilter | null) => {
    if (!value) return;

    onChange({
      ...filters,
      completed:
        value === "all" ? undefined : value === "completed",
    });
  };

  const changePriority = (value: TaskPriorityFilter | null) => {
    if (!value) return;

    onChange({
      ...filters,
      priority: value === "all" ? undefined : value,
    });
  };

  return (
    <section
      className="flex min-w-0 flex-col gap-3"
      aria-label={tTasks("filterLabel")}
    >
      <div className="grid min-w-0 overflow-hidden rounded-lg border border-input bg-background sm:grid-cols-[minmax(0,1fr)_11rem_12rem]">
        <div className="relative min-w-0 border-b border-border sm:border-r sm:border-b-0">
          <label htmlFor="task-search" className="sr-only">
            {tTasks("searchLabel")}
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            key={filters.search ?? ""}
            id="task-search"
            defaultValue={filters.search ?? ""}
            onChange={(event) => changeSearch(event.target.value)}
            className="h-9 rounded-none border-0 bg-transparent pl-9 shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-inset dark:bg-transparent"
            placeholder={tTasks("searchPlaceholder")}
            maxLength={160}
            autoComplete="off"
          />
        </div>

        <div className="min-w-0 border-b border-border sm:border-r sm:border-b-0">
          <label className="sr-only">
            {tTasks("status")}
          </label>
          <Select value={status} onValueChange={changeStatus}>
            <SelectTrigger
              className="h-9 w-full rounded-none border-0 bg-transparent px-3 shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-inset dark:bg-transparent dark:hover:bg-transparent"
              aria-label={tTasks("status")}
            >
              <SelectValue>
                {(value: TaskStatusFilter) =>
                  value === "all" ? tTasks("allStatuses") : tTasks(value)
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              side="bottom"
              align="start"
              sideOffset={6}
              alignItemWithTrigger={false}
              className="p-1"
            >
              <SelectItem value="all">{tTasks("allStatuses")}</SelectItem>
              <SelectItem value="pending">{tTasks("pending")}</SelectItem>
              <SelectItem value="completed">{tTasks("completed")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-0">
          <label className="sr-only">
            {tCommon("fields.priority")}
          </label>
          <Select value={priority} onValueChange={changePriority}>
            <SelectTrigger
              className="h-9 w-full rounded-none border-0 bg-transparent px-3 shadow-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-inset dark:bg-transparent dark:hover:bg-transparent"
              aria-label={tCommon("fields.priority")}
            >
              <SelectValue>
                {(value: TaskPriorityFilter) =>
                  value === "all"
                    ? tTasks("allPriorities")
                    : priorityLabels[value]
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              side="bottom"
              align="start"
              sideOffset={6}
              alignItemWithTrigger={false}
              className="p-1"
            >
              <SelectItem value="all">{tTasks("allPriorities")}</SelectItem>
              {(["low", "medium", "high"] as const).map((value) => (
                <SelectItem key={value} value={value}>
                  {priorityLabels[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="self-end"
        disabled={!hasFilters}
        onClick={() => {
          if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
          onChange({});
        }}
      >
        <RotateCcw aria-hidden="true" />
        {tTasks("clearFilters")}
      </Button>
    </section>
  );
};

export { TaskFilters };
export type {
  TaskFiltersProps,
  TaskPriorityFilter,
  TaskStatusFilter,
};
