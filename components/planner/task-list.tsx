"use client";

import { AnimatePresence, motion } from "motion/react";
import { DueBadge, StatusSelect } from "@/components/planner/badges";
import { DoneCheckbox, REVEAL_ON_HOVER, TaskMeta, TaskTitle } from "@/components/planner/task-card";
import { TaskMenu, type TaskHandlers } from "@/components/planner/task-menu";
import type { Permissions } from "@/lib/permissions";
import type { Task } from "@/lib/types";

/** All tasks in a table-like list, with a status dropdown on each row. */
export function TaskList({
  tasks,
  totalCount,
  today,
  permissions,
  handlers,
  pending,
}: {
  tasks: Task[];
  /** Tasks in the space before search and filters. */
  totalCount: number;
  today: string | null;
  permissions: Permissions;
  handlers: TaskHandlers;
  pending: Record<string, number>;
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div
        aria-hidden
        className="hidden items-center gap-4 border-b bg-muted/40 px-4 py-2.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase sm:flex"
      >
        <span className="w-4.5" />
        <span className="flex-1">Task</span>
        <span className="w-40">Due date</span>
        <span className="w-28">Status</span>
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
                className="w-28"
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
                className="group flex items-start gap-3 px-3 py-3 transition-colors hover:bg-muted/30 sm:items-center sm:gap-4 sm:px-4"
              >
                <DoneCheckbox task={task} permissions={permissions} handlers={handlers} className="mt-px sm:mt-0" />
                <div className="min-w-0 flex-1">
                  <TaskTitle task={task} />
                  <div className="mt-0.5 hidden sm:block">
                    <TaskMeta task={task} today={today} pending={isPending} />
                  </div>
                  {/* Phones: status and due date on a second line */}
                  <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
                    {statusSelect}
                    <DueBadge task={task} today={today} />
                    {isPending && <TaskMeta task={task} today={today} pending />}
                  </div>
                </div>
                <div className="hidden w-40 sm:block">
                  <DueBadge task={task} today={today} />
                </div>
                <div className="hidden w-28 sm:block">{statusSelect}</div>
                <div className="flex w-7 justify-end">
                  <TaskMenu task={task} permissions={permissions} handlers={handlers} className={REVEAL_ON_HOVER} />
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <p className="border-t bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
        {tasks.length === totalCount
          ? `${totalCount} ${totalCount === 1 ? "task" : "tasks"}`
          : `Showing ${tasks.length} of ${totalCount} tasks`}
      </p>
    </div>
  );
}
