"use client";

import { AnimatePresence, motion } from "motion/react";
import { DueBadge, StatusSelect } from "@/components/planner/badges";
import { DoneCheckbox, PendingSpinner, TaskTitle } from "@/components/planner/task-card";
import { TaskMenu, type TaskHandlers } from "@/components/planner/task-menu";
import type { Permissions } from "@/lib/permissions";
import type { Task } from "@/lib/types";

/** All tasks in one list, with a status dropdown on each row. */
export function TaskList({
  tasks,
  today,
  permissions,
  handlers,
  pending,
}: {
  tasks: Task[];
  today: string | null;
  permissions: Permissions;
  handlers: TaskHandlers;
  pending: Record<string, number>;
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div
        aria-hidden
        className="hidden items-center gap-3 border-b bg-muted/50 px-4 py-2 text-xs font-medium text-muted-foreground sm:flex"
      >
        <span className="w-4" />
        <span className="flex-1">Task</span>
        <span className="w-40">Due</span>
        <span className="w-26">Status</span>
        <span className="w-7" />
      </div>
      <ul className="divide-y">
        <AnimatePresence initial={false}>
          {tasks.map((task) => {
            const isPending = (pending[task.id] ?? 0) > 0;
            const statusSelect = (
              <StatusSelect
                value={task.status}
                onChange={(status) => handlers.onMove(task, status)}
                disabled={!permissions.canChangeStatus}
                label={`Status of "${task.title}"`}
              />
            );
            return (
              <motion.li
                key={task.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-3 px-3 py-3 sm:items-center sm:px-4"
              >
                <DoneCheckbox
                  task={task}
                  permissions={permissions}
                  handlers={handlers}
                  className="mt-0.5 sm:mt-0"
                />
                <div className="min-w-0 flex-1">
                  <TaskTitle task={task} />
                  {/* Phones: due date and status on a second line */}
                  <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
                    {statusSelect}
                    <DueBadge task={task} today={today} />
                    <PendingSpinner show={isPending} />
                  </div>
                  <div className="hidden sm:block">
                    <PendingSpinner show={isPending} />
                  </div>
                </div>
                <div className="hidden w-40 sm:block">
                  <DueBadge task={task} today={today} />
                </div>
                <div className="hidden sm:block">{statusSelect}</div>
                <div className="w-7">
                  <TaskMenu task={task} permissions={permissions} handlers={handlers} />
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
