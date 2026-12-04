"use client";

import { Loader2 } from "lucide-react";
import { DueBadge } from "@/components/planner/badges";
import { TaskMenu, type TaskHandlers } from "@/components/planner/task-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { formatAdded } from "@/lib/dates";
import type { Permissions } from "@/lib/permissions";
import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface TaskItemProps {
  task: Task;
  today: string | null;
  permissions: Permissions;
  handlers: TaskHandlers;
  /** A request for this task is in flight. */
  pending: boolean;
}

/** Round "complete" toggle, green once the task is done. */
export function DoneCheckbox({
  task,
  permissions,
  handlers,
  className,
}: Pick<TaskItemProps, "task" | "permissions" | "handlers"> & { className?: string }) {
  const done = task.status === "done";
  return (
    <Checkbox
      checked={done}
      disabled={!permissions.canChangeStatus}
      onCheckedChange={() => handlers.onToggleDone(task)}
      aria-label={done ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
      className={cn(
        "size-4.5 rounded-full border-muted-foreground/45 transition-colors hover:border-success",
        "data-checked:border-success data-checked:bg-success data-checked:text-background dark:data-checked:bg-success",
        className,
      )}
    />
  );
}

export function TaskTitle({ task, className }: { task: Task; className?: string }) {
  return (
    <h3
      className={cn(
        "text-sm leading-5 font-medium break-words",
        task.status === "done" && "text-muted-foreground line-through decoration-muted-foreground/70",
        className,
      )}
    >
      {task.title}
    </h3>
  );
}

/** "Saving" while a request is in flight, otherwise when the task was added. */
export function TaskMeta({ task, today, pending }: Pick<TaskItemProps, "task" | "today" | "pending">) {
  if (pending) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Loader2 aria-hidden className="size-3.5 animate-spin" />
        Saving
      </span>
    );
  }
  return <span className="text-xs text-muted-foreground">{formatAdded(task.createdAt, today)}</span>;
}

/** On mouse devices the "..." menu appears on hover or focus; touch screens always show it. */
export const REVEAL_ON_HOVER =
  "pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100 aria-expanded:opacity-100";

/** A task on the board: title row, then a footer with the due date and when it was added. */
export function TaskCard({ task, today, permissions, handlers, pending }: TaskItemProps) {
  return (
    <article
      className={cn(
        "group rounded-lg border bg-card shadow-xs transition-[border-color,box-shadow] hover:border-foreground/15 hover:shadow-sm",
        task.status === "done" && "bg-card/60",
      )}
    >
      <div className="flex items-start gap-3 px-3 pt-3 pb-2.5">
        <DoneCheckbox task={task} permissions={permissions} handlers={handlers} className="mt-px" />
        <TaskTitle task={task} className="min-w-0 flex-1" />
        <TaskMenu
          task={task}
          permissions={permissions}
          handlers={handlers}
          className={cn("-my-1 -mr-1.5", REVEAL_ON_HOVER)}
        />
      </div>
      <div className="flex items-center justify-between gap-2 border-t px-3 py-2">
        <DueBadge task={task} today={today} />
        <TaskMeta task={task} today={today} pending={pending} />
      </div>
    </article>
  );
}
