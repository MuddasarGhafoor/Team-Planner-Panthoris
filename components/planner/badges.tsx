"use client";

import { CalendarDays, CircleAlert, Clock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { dueInfo, formatDateKey, formatDateKeyLong, type DueTone } from "@/lib/dates";
import { STATUS_LABELS, STATUSES, type Status, type Task } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_DOT: Record<Status, string> = {
  todo: "bg-muted-foreground/55",
  doing: "bg-primary",
  done: "bg-success",
};

export function StatusDot({ status, className }: { status: Status; className?: string }) {
  return <span aria-hidden className={cn("size-2 shrink-0 rounded-full", STATUS_DOT[status], className)} />;
}

const DUE_STYLES: Record<DueTone, string> = {
  overdue: "bg-destructive/10 text-destructive dark:bg-destructive/15",
  today: "bg-warning/15 text-warning-foreground",
  soon: "bg-accent text-accent-foreground",
  later: "bg-muted text-muted-foreground",
  done: "bg-muted text-muted-foreground",
};

const DUE_ICONS: Record<DueTone, typeof CalendarDays> = {
  overdue: CircleAlert,
  today: Clock,
  soon: CalendarDays,
  later: CalendarDays,
  done: CalendarDays,
};

/** Due date with an urgency color: overdue, due today, soon, later (or plain once done). */
export function DueBadge({ task, today }: { task: Task; today: string | null }) {
  const info = today ? dueInfo(task, today) : { tone: "later" as const, label: formatDateKey(task.dueDate) };
  const Icon = DUE_ICONS[info.tone];

  return (
    <span
      title={`Due ${formatDateKeyLong(task.dueDate)}`}
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-1.5 text-xs font-medium whitespace-nowrap tabular-nums",
        DUE_STYLES[info.tone],
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {info.label}
      <span className="sr-only">, due {formatDateKeyLong(task.dueDate)}</span>
    </span>
  );
}

const STATUS_ITEMS = STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] }));

/** Compact status dropdown used in list rows. */
export function StatusSelect({
  value,
  onChange,
  disabled,
  label,
  className,
}: {
  value: Status;
  onChange: (status: Status) => void;
  disabled?: boolean;
  /** Accessible name, e.g. `Status of "Renew passport"`. */
  label: string;
  className?: string;
}) {
  return (
    <Select
      value={value}
      items={STATUS_ITEMS}
      disabled={disabled}
      onValueChange={(next) => {
        if (next && next !== value) onChange(next as Status);
      }}
    >
      <SelectTrigger size="sm" aria-label={label} className={cn("w-26 bg-card", className)}>
        <SelectValue>
          {(current: Status) => (
            <>
              <StatusDot status={current} />
              {STATUS_LABELS[current]}
            </>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((status) => (
          <SelectItem key={status} value={status}>
            <StatusDot status={status} />
            {STATUS_LABELS[status]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
