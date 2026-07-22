"use client";

import { useState } from "react";
import { Eye, LoaderCircle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteTaskAction } from "../../../actions/delete-task/delete-task.action";
import type { Task } from "../../../types/task.types";
import { TaskDetailSheet } from "../../task-detail-sheet";
import { TaskManagerSheet } from "../../task-manager-sheet";

interface TaskActionsCellProps {
  onDeleted: () => void;
  onUpdated: (task: Task) => void;
  task: Task;
}

const TaskActionsCell = ({
  onDeleted,
  onUpdated,
  task,
}: TaskActionsCellProps) => {
  const tCommon = useTranslations("common");
  const tTasks = useTranslations("tasks");
  const [menuOpen, setMenuOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const openDetail = () => {
    setMenuOpen(false);
    setDetailOpen(true);
  };

  const openDelete = () => {
    setMenuOpen(false);
    setDeleteOpen(true);
  };

  const openEdit = () => {
    setMenuOpen(false);
    setEditOpen(true);
  };

  const handleDelete = async () => {
    if (isDeleting) return;

    setIsDeleting(true);

    try {
      await deleteTaskAction(task.id);
      toast.success(tTasks("deleteSuccess"));
      setDeleteOpen(false);
      onDeleted();
    } catch {
      toast.error(tTasks("deleteError"));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={tTasks("actions")}
            />
          }
        >
          <MoreHorizontal aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-40">
          <DropdownMenuItem onClick={openDetail}>
            <Eye aria-hidden="true" />
            {tTasks("viewDetails")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={openEdit}>
            <Pencil aria-hidden="true" />
            {tTasks("editTask")}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={openDelete}>
            <Trash2 aria-hidden="true" />
            {tCommon("actions.deleteTask")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <TaskDetailSheet
        task={task}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />

      <TaskManagerSheet
        key={`${task.id}:${task.title}:${task.description ?? ""}:${task.priority}`}
        task={task}
        open={editOpen}
        onOpenChange={setEditOpen}
        onUpdated={onUpdated}
        showDelete={false}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="min-w-0 max-w-[calc(100vw-2rem)] overflow-x-hidden">
          <AlertDialogHeader className="min-w-0">
            <AlertDialogTitle className="min-w-0 [overflow-wrap:anywhere]">
              {tTasks("deleteDialogTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">
              {tTasks("deleteDialogDescription", { title: task.title })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="min-w-0">
            <AlertDialogCancel disabled={isDeleting}>
              {tCommon("actions.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={() => void handleDelete()}
            >
              {isDeleting && (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              )}
              {tTasks(isDeleting ? "deleting" : "deleteAction")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export { TaskActionsCell };
export type { TaskActionsCellProps };
