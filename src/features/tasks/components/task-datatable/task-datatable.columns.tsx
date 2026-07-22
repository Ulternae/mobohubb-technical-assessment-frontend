import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Task, TaskPriority } from "../../types/task.types";
import { TaskActionsCell } from "./task-actions";

interface GetTaskDatatableColumnsInput {
  createdLabel: string;
  descriptionLabel: string;
  formatDate: (value: string) => string;
  noDescriptionLabel: string;
  onDeleted: () => void;
  onUpdated: () => void;
  priorityLabel: string;
  priorityLabels: Record<TaskPriority, string>;
  statusLabel: string;
  statusLabels: {
    completed: string;
    pending: string;
  };
  titleLabel: string;
}

const priorityClasses: Record<TaskPriority, string> = {
  low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  high: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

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
      <span className="block max-w-56 truncate font-medium">
        {row.original.title}
      </span>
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
      <Badge
        variant="outline"
        className={priorityClasses[row.original.priority]}
      >
        {priorityLabels[row.original.priority]}
      </Badge>
    ),
  },
  {
    id: "status",
    accessorKey: "completed",
    minSize: 130,
    header: statusLabel,
    cell: ({ row }) => (
      <span
        className={cn(
          "inline-flex items-center gap-2 text-sm",
          row.original.completed
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-muted-foreground",
        )}
      >
        <span
          className={cn(
            "size-1.5 rounded-full",
            row.original.completed ? "bg-emerald-500" : "bg-muted-foreground",
          )}
          aria-hidden="true"
        />
        {statusLabels[row.original.completed ? "completed" : "pending"]}
      </span>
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
