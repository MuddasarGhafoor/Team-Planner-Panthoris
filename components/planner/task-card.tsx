"use client";

import { Loader2 } from "lucide-react";
import { DueBadge } from "@/components/planner/badges";
import { TaskMenu, type TaskHandlers } from "@/components/planner/task-menu";
import { Checkbox } from "@/components/ui/checkbox";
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
      className={className}
    />
  );
}

export function TaskTitle({ task, className }: { task: Task; className?: string }) {
  return (
    <p
      className={cn(
        "text-sm leading-snug font-medium break-words",
        task.status === "done" && "text-muted-foreground line-through decoration-muted-foreground/70",
        className,
      )}
    >
      {task.title}
    </p>
  );
}

export function PendingSpinner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Loader2 aria-hidden className="size-3.5 animate-spin" />
      Saving
    </span>
  );
}

/** A task on the board. `overlay` is the copy that follows the pointer while dragging. */
export function TaskCard({
  task,
  today,
  permissions,
  handlers,
  pending,
  dragging = false,
  overlay = false,
}: TaskItemProps & { dragging?: boolean; overlay?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-3 transition-[opacity,box-shadow]",
        overlay ? "rotate-1 shadow-md ring-1 ring-primary/25" : "shadow-xs hover:border-foreground/15",
        dragging && "opacity-40",
      )}
    >
      <div className="flex items-start gap-3">
        <DoneCheckbox task={task} permissions={permissions} handlers={handlers} className="mt-0.5" />
        <div className="min-w-0 flex-1">
          <TaskTitle task={task} />
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <DueBadge task={task} today={today} />
            <PendingSpinner show={pending} />
          </div>
        </div>
        <TaskMenu task={task} permissions={permissions} handlers={handlers} className="-mt-1 -mr-1.5" />
      </div>
    </div>
  );
}
