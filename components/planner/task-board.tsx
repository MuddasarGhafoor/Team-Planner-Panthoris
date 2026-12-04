"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { StatusDot } from "@/components/planner/badges";
import { TaskCard } from "@/components/planner/task-card";
import type { TaskHandlers } from "@/components/planner/task-menu";
import { Button } from "@/components/ui/button";
import type { Permissions } from "@/lib/permissions";
import { STATUS_LABELS, STATUSES, type Status, type Task } from "@/lib/types";

interface BoardProps {
  tasks: Task[];
  today: string | null;
  permissions: Permissions;
  handlers: TaskHandlers;
  pending: Record<string, number>;
  onAdd: (status: Status) => void;
}

/** Three status columns (To do, Doing, Done). Stacks into one column on phones. */
export function TaskBoard({ tasks, ...props }: BoardProps) {
  return (
    <div className="grid items-start gap-4 md:grid-cols-3">
      {STATUSES.map((status) => (
        <BoardColumn key={status} status={status} tasks={tasks.filter((task) => task.status === status)} {...props} />
      ))}
    </div>
  );
}

function BoardColumn({
  status,
  tasks,
  today,
  permissions,
  handlers,
  pending,
  onAdd,
}: Omit<BoardProps, "tasks"> & { status: Status; tasks: Task[] }) {
  const headingId = `column-${status}`;
  const label = STATUS_LABELS[status];

  return (
    <section aria-labelledby={headingId} className="flex flex-col overflow-hidden rounded-xl border bg-column">
      <header className="flex h-11 items-center gap-2 border-b bg-card/50 pr-1.5 pl-3.5">
        <StatusDot status={status} className="size-2.5" />
        <h2 id={headingId} className="text-sm font-semibold">
          {label}
        </h2>
        <span className="min-w-5 rounded-md bg-muted px-1.5 text-center text-xs font-medium tabular-nums text-muted-foreground">
          {tasks.length}
        </span>
        {permissions.canCreate && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="ml-auto text-muted-foreground"
            aria-label={`Add a task to ${label}`}
            onClick={() => onAdd(status)}
          >
            <Plus />
          </Button>
        )}
      </header>
      <div className="flex flex-col gap-2 p-2">
        <AnimatePresence initial={false}>
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              layout="position"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <TaskCard
                task={task}
                today={today}
                permissions={permissions}
                handlers={handlers}
                pending={(pending[task.id] ?? 0) > 0}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        {tasks.length === 0 && (
          <div className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-3 py-5 text-center">
            <p className="text-xs text-muted-foreground">No tasks here</p>
            {permissions.canCreate && (
              <Button variant="link" size="xs" className="h-auto p-0 text-xs" onClick={() => onAdd(status)}>
                Add a task
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
