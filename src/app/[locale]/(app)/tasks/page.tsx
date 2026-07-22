"use client";

import { useState } from "react";
import { TaskDatatable } from "@/features/tasks/components/task-datatable";
import { TaskManagerHeader } from "@/features/tasks/components/task-manager-header";

const TasksPage = () => {
  const [tableRefreshKey, setTableRefreshKey] = useState(0);

  return (
    <main className="min-w-0 w-full max-w-5xl py-4 md:py-8">
      <div className="flex min-w-0 flex-col gap-6">
        <TaskManagerHeader
          onCreated={() => setTableRefreshKey((current) => current + 1)}
        />
        <TaskDatatable refreshKey={tableRefreshKey} />
      </div>
    </main>
  );
};

export default TasksPage;
