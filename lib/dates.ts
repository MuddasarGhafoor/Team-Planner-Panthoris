import { addDays, differenceInCalendarDays, format, isSameYear } from "date-fns";
import type { Task } from "@/lib/types";

/** A Date as a local calendar day, "YYYY-MM-DD". */
export function toDateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

/** "YYYY-MM-DD" as a Date at local midnight (never parsed as UTC). */
export function fromDateKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function todayKey() {
  return toDateKey(new Date());
}

/** A day relative to `fromKey`, e.g. shiftDateKey(today, 1) = tomorrow. */
export function shiftDateKey(fromKey: string, days: number) {
  return toDateKey(addDays(fromDateKey(fromKey), days));
}

/** "Dec 4", or "Dec 4, 2027" when it isn't this year. */
export function formatDateKey(key: string, today?: string) {
  const date = fromDateKey(key);
  const sameYear = today ? isSameYear(date, fromDateKey(today)) : true;
  return format(date, sameYear ? "MMM d" : "MMM d, yyyy");
}

/** "Friday, December 4, 2026" for screen readers and the date picker. */
export function formatDateKeyLong(key: string) {
  return format(fromDateKey(key), "EEEE, MMMM d, yyyy");
}

/** "Added today", "Added yesterday" or "Added Dec 2" from a task's createdAt timestamp. */
export function formatAdded(iso: string, today: string | null) {
  const day = toDateKey(new Date(iso));
  if (today && day === today) return "Added today";
  if (today && day === shiftDateKey(today, -1)) return "Added yesterday";
  return `Added ${formatDateKey(day, today ?? undefined)}`;
}

export type DueTone = "overdue" | "today" | "soon" | "later" | "done";

export interface DueInfo {
  tone: DueTone;
  label: string;
}

/** How urgent a task's due date is, with a short label for the badge. */
export function dueInfo(task: Pick<Task, "dueDate" | "status">, today: string): DueInfo {
  const days = differenceInCalendarDays(fromDateKey(task.dueDate), fromDateKey(today));
  const date = formatDateKey(task.dueDate, today);

  if (task.status === "done") return { tone: "done", label: date };
  if (days < 0) {
    return { tone: "overdue", label: days === -1 ? "Overdue · yesterday" : `Overdue · ${date}` };
  }
  if (days === 0) return { tone: "today", label: "Due today" };
  if (days === 1) return { tone: "soon", label: "Tomorrow" };
  if (days <= 6) return { tone: "soon", label: `In ${days} days` };
  return { tone: "later", label: date };
}
