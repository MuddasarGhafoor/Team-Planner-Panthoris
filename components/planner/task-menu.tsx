"use client";

import { Lock, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { StatusDot } from "@/components/planner/badges";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Permissions } from "@/lib/permissions";
import { STATUS_LABELS, STATUSES, type Status, type Task } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface TaskHandlers {
  onEdit: (task: Task) => void;
  onMove: (task: Task, status: Status) => void;
  onToggleDone: (task: Task) => void;
  onDelete: (task: Task) => void;
}

/** The "..." menu on a card or row: edit, move to another status, delete. Hidden for guests. */
export function TaskMenu({
  task,
  permissions,
  handlers,
  className,
}: {
  task: Task;
  permissions: Permissions;
  handlers: TaskHandlers;
  className?: string;
}) {
  if (!permissions.canEdit && !permissions.canChangeStatus) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for "${task.title}"`}
            className={cn("text-muted-foreground", className)}
          />
        }
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem disabled={!permissions.canEdit} onClick={() => handlers.onEdit(task)}>
          <Pencil />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Move to</DropdownMenuLabel>
          {STATUSES.filter((status) => status !== task.status).map((status) => (
            <DropdownMenuItem
              key={status}
              disabled={!permissions.canChangeStatus}
              onClick={() => handlers.onMove(task, status)}
            >
              <span className="flex size-4 items-center justify-center">
                <StatusDot status={status} />
              </span>
              {STATUS_LABELS[status]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={!permissions.canDelete}
          onClick={() => handlers.onDelete(task)}
        >
          <Trash2 />
          Delete
          {!permissions.canDelete && <Lock className="ml-auto" />}
        </DropdownMenuItem>
        {!permissions.canDelete && (
          <p className="px-1.5 pt-0.5 pb-1 text-xs text-muted-foreground">Only the owner can delete tasks.</p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
