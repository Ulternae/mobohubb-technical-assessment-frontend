import type { ColumnDef } from "@tanstack/react-table";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Task, TaskPriority } from "../../types/task.types";
import { TaskActionsCell } from "./task-actions";
import { TaskPriorityCell } from "./task-priority-cell";
import { TaskStatusCell } from "./task-status-cell";

interface GetTaskDatatableColumnsInput {
  createdLabel: string;
  descriptionLabel: string;
  formatDate: (value: string) => string;
  noDescriptionLabel: string;
  onDeleted: () => void;
  onUpdated: (task: Task) => void;
  priorityLabel: string;
  priorityLabels: Record<TaskPriority, string>;
  statusLabel: string;
  statusLabels: {
    completed: string;
    pending: string;
  };
  titleLabel: string;
}

const getTaskDatatableColumns = ({
  createdLabel,
  descriptionLabel,
  formatDate,
  noDescriptionLabel,
  onDeleted,
  onUpdated,
  priorityLabel,
  priorityLabels,
  statusLabel,
  statusLabels,
  titleLabel,
}: GetTaskDatatableColumnsInput): ColumnDef<Task>[] => [
  {
    id: "title",
    accessorKey: "title",
    minSize: 220,
    header: titleLabel,
    cell: ({ row }) => (
      <Popover>
        <PopoverTrigger
          render={
            <button
              type="button"
              className="block max-w-56 truncate text-left font-medium outline-none transition-colors hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
          }
        >
          {row.original.title}
        </PopoverTrigger>
        <PopoverContent
          side="bottom"
          align="start"
          sideOffset={6}
          className="w-80"
        >
          <PopoverTitle>{titleLabel}</PopoverTitle>
          <p className="max-h-48 min-w-0 overflow-y-auto whitespace-pre-wrap [overflow-wrap:anywhere] text-sm font-medium text-muted-foreground leading-relaxed">
            {row.original.title}
          </p>
        </PopoverContent>
      </Popover>
    ),
  },
  {
    id: "description",
    accessorKey: "description",
    minSize: 240,
    size: 280,
    header: descriptionLabel,
    cell: ({ row }) => {
      const description = row.original.description;

      if (!description) {
        return (
          <span className="text-sm text-muted-foreground">
            {noDescriptionLabel}
          </span>
        );
      }

      return (
        <Popover>
          <PopoverTrigger
            render={
              <button
                type="button"
                className="block max-w-64 truncate text-left text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
            }
          >
            {description}
          </PopoverTrigger>
          <PopoverContent
            side="bottom"
            align="start"
            sideOffset={6}
            className="w-80"
          >
            <PopoverTitle>{descriptionLabel}</PopoverTitle>
            <p className="max-h-48 min-w-0 overflow-y-auto whitespace-pre-wrap [overflow-wrap:anywhere] text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </PopoverContent>
        </Popover>
      );
    },
  },
  {
    id: "priority",
    accessorKey: "priority",
    minSize: 120,
    header: priorityLabel,
    cell: ({ row }) => (
      <TaskPriorityCell
        task={row.original}
        priorityLabels={priorityLabels}
        onUpdated={onUpdated}
      />
    ),
  },
  {
    id: "status",
    accessorKey: "completed",
    minSize: 130,
    header: statusLabel,
    cell: ({ row }) => (
      <TaskStatusCell
        task={row.original}
        statusLabels={statusLabels}
        onUpdated={onUpdated}
      />
    ),
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    minSize: 150,
    header: createdLabel,
    cell: ({ row }) => (
      <time
        dateTime={row.original.createdAt}
        className="text-sm text-muted-foreground"
      >
        {formatDate(row.original.createdAt)}
      </time>
    ),
  },
  {
    id: "actions",
    minSize: 48,
    maxSize: 48,
    size: 48,
    header: "",
    cell: ({ row }) => (
      <TaskActionsCell
        task={row.original}
        onDeleted={onDeleted}
        onUpdated={onUpdated}
      />
    ),
  },
];

export { getTaskDatatableColumns };
export type { GetTaskDatatableColumnsInput };
