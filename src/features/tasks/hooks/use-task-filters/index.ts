"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { TaskFilters, TaskPriority } from "../../types/task.types";

const priorities: TaskPriority[] = ["low", "medium", "high"];

const useTaskFilters = () => {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPathname = pathname ?? "/";
  const completedParam = searchParams?.get("completed");
  const priorityParam = searchParams?.get("priority");
  const searchParam = searchParams?.get("search")?.trim() || undefined;
  const pageParam = Number(searchParams?.get("page"));
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const filters = useMemo<TaskFilters>(
    () => ({
      completed:
        completedParam === "true"
          ? true
          : completedParam === "false"
            ? false
            : undefined,
      priority: priorities.includes(priorityParam as TaskPriority)
        ? (priorityParam as TaskPriority)
        : undefined,
      search: searchParam,
    }),
    [completedParam, priorityParam, searchParam],
  );

  const replaceQuery = useCallback(
    (nextFilters: TaskFilters, nextPage: number) => {
      const params = new URLSearchParams(searchParams?.toString() ?? "");

      if (nextFilters.completed === undefined) params.delete("completed");
      else params.set("completed", String(nextFilters.completed));

      if (nextFilters.priority === undefined) params.delete("priority");
      else params.set("priority", nextFilters.priority);

      const search = nextFilters.search?.trim();
      if (!search) params.delete("search");
      else params.set("search", search);

      if (nextPage <= 1) params.delete("page");
      else params.set("page", String(nextPage));

      const query = params.toString();
      router.replace(query ? `${currentPathname}?${query}` : currentPathname, {
        scroll: false,
      });
    },
    [currentPathname, router, searchParams],
  );

  const setFilters = useCallback(
    (nextFilters: TaskFilters) => replaceQuery(nextFilters, 1),
    [replaceQuery],
  );

  const setPage = useCallback(
    (nextPage: number) => replaceQuery(filters, nextPage),
    [filters, replaceQuery],
  );

  return {
    filters,
    page,
    setFilters,
    setPage,
  };
};

export { useTaskFilters };
