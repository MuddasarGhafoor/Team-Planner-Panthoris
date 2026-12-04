/** Pure helpers for filtering, sorting and summarizing tasks. */

import { shiftDateKey } from "@/lib/dates";
import type { SpaceId, Status, Task, TaskInput } from "@/lib/types";

export type SortKey = "due-asc" | "due-desc" | "newest" | "title";
export type StatusFilter = Status | "all";

export const SORT_LABELS: Record<SortKey, string> = {
  "due-asc": "Due soonest",
  "due-desc": "Due latest",
  newest: "Newest first",
  title: "Title A to Z",
};

export function filterTasks(tasks: Task[], query: string, status: StatusFilter) {
  const needle = query.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      (status === "all" || task.status === status) &&
      (!needle || task.title.toLowerCase().includes(needle)),
  );
}

export function sortTasks(tasks: Task[], sort: SortKey) {
  const sorted = [...tasks];
  switch (sort) {
    case "due-asc":
      return sorted.sort(
        (a, b) => a.dueDate.localeCompare(b.dueDate) || a.createdAt.localeCompare(b.createdAt),
      );
    case "due-desc":
      return sorted.sort(
        (a, b) => b.dueDate.localeCompare(a.dueDate) || a.createdAt.localeCompare(b.createdAt),
      );
    case "newest":
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "title":
      return sorted.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));
  }
}

export interface Summary {
  total: number;
  todo: number;
  doing: number;
  done: number;
  overdue: number;
}

export function summarize(tasks: Task[], today: string | null): Summary {
  const summary: Summary = { total: tasks.length, todo: 0, doing: 0, done: 0, overdue: 0 };
  for (const task of tasks) {
    summary[task.status] += 1;
    if (today && task.status !== "done" && task.dueDate < today) summary.overdue += 1;
  }
  return summary;
}

/** A few example tasks with mixed dates and statuses, so every badge shows up. */
export function sampleTasks(space: SpaceId, today: string): TaskInput[] {
  const day = (offset: number) => shiftDateKey(today, offset);
  if (space === "personal") {
    return [
      { title: "Renew passport", dueDate: day(-2), status: "todo" },
      { title: "Book dentist appointment", dueDate: day(0), status: "doing" },
      { title: "Plan weekend trip", dueDate: day(5), status: "todo" },
      { title: "Pay electricity bill", dueDate: day(-1), status: "done" },
    ];
  }
  return [
    { title: "Fix login redirect bug", dueDate: day(-1), status: "doing" },
    { title: "Prepare sprint demo", dueDate: day(0), status: "todo" },
    { title: "Review onboarding designs", dueDate: day(1), status: "todo" },
    { title: "Write release notes", dueDate: day(3), status: "done" },
  ];
}
