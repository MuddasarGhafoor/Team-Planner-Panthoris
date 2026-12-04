"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { StatusDot } from "@/components/planner/badges";
import { TaskCard, type TaskItemProps } from "@/components/planner/task-card";
import type { TaskHandlers } from "@/components/planner/task-menu";
import { Button } from "@/components/ui/button";
import type { Permissions } from "@/lib/permissions";
import { STATUS_LABELS, STATUSES, type Status, type Task } from "@/lib/types";
import { cn } from "@/lib/utils";

interface BoardProps {
  tasks: Task[];
  today: string | null;
  permissions: Permissions;
  handlers: TaskHandlers;
  pending: Record<string, number>;
  onAdd: (status: Status) => void;
}

/** Drag only starts from the card itself, never from its checkbox, menu or other controls. */
const INTERACTIVE = "button, a, input, [role='checkbox'], [role='menuitem']";

function startsOnControl(event: Event | React.SyntheticEvent) {
  return event.target instanceof Element && event.target.closest(INTERACTIVE) !== null;
}

/** Three status columns. Cards can be dragged to another column to change their status. */
export function TaskBoard({ tasks, today, permissions, handlers, pending, onAdd }: BoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // On touch screens, press and hold to drag, so normal scrolling still works.
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  );

  const activeTask = tasks.find((task) => task.id === activeId) ?? null;
  const titleOf = (id: string | number) => tasks.find((task) => task.id === id)?.title ?? "Task";
  const columnOf = (id: string | number) => STATUS_LABELS[id as Status] ?? "a column";

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${titleOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${titleOf(active.id)} is over ${columnOf(over.id)}.` : `${titleOf(active.id)} is not over a column.`,
    onDragEnd: ({ active, over }) =>
      over ? `${titleOf(active.id)} was moved to ${columnOf(over.id)}.` : `${titleOf(active.id)} was dropped.`,
    onDragCancel: ({ active }) => `Moving ${titleOf(active.id)} was cancelled.`,
  };

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) return;
    const task = tasks.find((t) => t.id === active.id);
    const status = over.id as Status;
    if (task && task.status !== status) handlers.onMove(task, status);
  }

  return (
    <DndContext
      id="task-board"
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={{ announcements }}
      onDragStart={({ active }) => setActiveId(String(active.id))}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="grid items-start gap-4 md:grid-cols-3">
        {STATUSES.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            tasks={tasks.filter((task) => task.status === status)}
            dragging={activeTask !== null}
            today={today}
            permissions={permissions}
            handlers={handlers}
            pending={pending}
            onAdd={onAdd}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {activeTask && (
          <TaskCard
            overlay
            task={activeTask}
            today={today}
            permissions={permissions}
            handlers={handlers}
            pending={false}
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}

function BoardColumn({
  status,
  tasks,
  dragging,
  today,
  permissions,
  handlers,
  pending,
  onAdd,
}: Omit<BoardProps, "tasks"> & { status: Status; tasks: Task[]; dragging: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: status, disabled: !permissions.canChangeStatus });
  const headingId = `column-${status}`;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className={cn(
        "flex flex-col rounded-xl border bg-column p-2 transition-colors",
        isOver && "border-primary/50 bg-accent/70",
      )}
    >
      <header className="flex h-9 items-center gap-2 px-1.5">
        <StatusDot status={status} />
        <h2 id={headingId} className="text-sm font-semibold">
          {STATUS_LABELS[status]}
        </h2>
        <span className="min-w-5 rounded-full border bg-background px-1.5 text-center text-xs tabular-nums text-muted-foreground">
          {tasks.length}
        </span>
        {permissions.canCreate && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="ml-auto text-muted-foreground"
            aria-label={`Add a task to ${STATUS_LABELS[status]}`}
            onClick={() => onAdd(status)}
          >
            <Plus />
          </Button>
        )}
      </header>
      <div className="flex min-h-20 flex-col gap-2 p-0.5 pt-1">
        <AnimatePresence initial={false}>
          {tasks.map((task) => (
            <DraggableCard
              key={task.id}
              task={task}
              today={today}
              permissions={permissions}
              handlers={handlers}
              pending={(pending[task.id] ?? 0) > 0}
            />
          ))}
        </AnimatePresence>
        {tasks.length === 0 && (
          <p
            className={cn(
              "flex min-h-20 flex-1 items-center justify-center rounded-lg border border-dashed px-3 text-center text-xs text-muted-foreground",
              dragging && "border-primary/40 text-foreground",
            )}
          >
            {dragging ? "Drop here" : "No tasks"}
          </p>
        )}
      </div>
    </section>
  );
}

function DraggableCard(props: TaskItemProps) {
  const disabled = !props.permissions.canChangeStatus;
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: props.task.id, disabled });

  // Wrap dnd-kit's mouse/touch handlers so pressing a control inside the card doesn't drag it.
  const dragHandlers = Object.fromEntries(
    Object.entries(listeners ?? {}).map(([name, handler]) => [
      name,
      (event: React.SyntheticEvent) => {
        if (!startsOnControl(event)) handler(event);
      },
    ]),
  );

  return (
    <motion.div
      ref={setNodeRef}
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={cn(!disabled && "cursor-grab touch-manipulation active:cursor-grabbing")}
      {...dragHandlers}
    >
      <TaskCard {...props} dragging={isDragging} />
    </motion.div>
  );
}
