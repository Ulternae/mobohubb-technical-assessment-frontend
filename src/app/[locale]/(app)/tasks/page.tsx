"use client";

import { useState } from "react";
import { TaskDatatable } from "@/features/tasks/components/task-datatable";
import { TaskFilters } from "@/features/tasks/components/task-filters";
import { TaskManagerHeader } from "@/features/tasks/components/task-manager-header";
import { useTaskFilters } from "@/features/tasks/hooks/use-task-filters";

const TasksPage = () => {
  const [tableRefreshKey, setTableRefreshKey] = useState(0);
  const { filters, page, setFilters, setPage } = useTaskFilters();

  const handleCreated = () => {
    if (page > 1) {
      setPage(1);
      return;
    }

    setTableRefreshKey((current) => current + 1);
  };

  return (
    <main className="w-full max-w-5xl min-w-0 py-4 md:py-8">
      <div className="flex min-w-0 flex-col gap-10 md:gap-12">
        <TaskManagerHeader onCreated={handleCreated} />
        <div className="flex min-w-0 flex-col gap-6">
          <TaskFilters filters={filters} onChange={setFilters} />
          <TaskDatatable
            filters={filters}
            page={page}
            onPageChange={setPage}
            refreshKey={tableRefreshKey}
          />
        </div>
      </div>
    </main>
  );
};

export default TasksPage;
