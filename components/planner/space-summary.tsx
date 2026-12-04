"use client";

import { CircleAlert, CircleCheck, CircleDashed, ListTodo } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { Summary } from "@/lib/tasks";
import { TASK_LIMIT } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Four small tiles: plan usage, in progress, done, overdue. */
export function SpaceSummary({
  summary,
  loading,
  onUpgrade,
}: {
  summary: Summary | null;
  loading: boolean;
  onUpgrade: () => void;
}) {
  const s = summary;
  const left = s ? TASK_LIMIT - s.total : 0;
  const donePercent = s && s.total > 0 ? Math.round((s.done / s.total) * 100) : 0;

  return (
    <dl className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
      <Tile icon={ListTodo} iconClassName="text-muted-foreground" label="Tasks used" loading={loading}>
        {s && (
          <>
            <Value>
              {s.total}
              <span className="text-base font-normal text-muted-foreground">/{TASK_LIMIT}</span>
            </Value>
            <Hint>
              {left > 0 ? (
                `${left} left on the free plan`
              ) : (
                <button
                  type="button"
                  onClick={onUpgrade}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Limit reached. Upgrade
                </button>
              )}
            </Hint>
            <Progress
              value={(s.total / TASK_LIMIT) * 100}
              aria-label={`${s.total} of ${TASK_LIMIT} tasks used`}
              className="mt-3 **:data-[slot=progress-track]:h-1.5"
            />
          </>
        )}
      </Tile>
      <Tile icon={CircleDashed} iconClassName="text-primary" label="Doing" loading={loading}>
        {s && (
          <>
            <Value>{s.doing}</Value>
            <Hint>{s.todo} still to do</Hint>
          </>
        )}
      </Tile>
      <Tile icon={CircleCheck} iconClassName="text-success" label="Done" loading={loading}>
        {s && (
          <>
            <Value>{s.done}</Value>
            <Hint>{s.total > 0 ? `${donePercent}% complete` : "Nothing yet"}</Hint>
          </>
        )}
      </Tile>
      <Tile icon={CircleAlert} iconClassName="text-destructive" label="Overdue" loading={loading}>
        {s && (
          <>
            <Value className={cn(s.overdue > 0 && "text-destructive")}>{s.overdue}</Value>
            <Hint>{s.overdue > 0 ? "Past their due date" : "All on track"}</Hint>
          </>
        )}
      </Tile>
    </dl>
  );
}

function Tile({
  icon: Icon,
  iconClassName,
  label,
  loading,
  children,
}: {
  icon: typeof ListTodo;
  iconClassName: string;
  label: string;
  loading: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-xl border bg-card">
      <dt className="flex items-center gap-2 border-b px-3 py-2.5 text-xs font-medium text-muted-foreground sm:px-4 sm:text-sm">
        <Icon className={cn("size-3.5 sm:size-4", iconClassName)} />
        {label}
      </dt>
      <dd className="flex-1 px-3 py-3 sm:px-4 sm:py-3.5">
        {loading ? (
          <>
            <Skeleton className="h-7 w-12" />
            <Skeleton className="mt-2 h-3.5 w-24" />
          </>
        ) : (
          children ?? <Value className="text-muted-foreground">&ndash;</Value>
        )}
      </dd>
    </div>
  );
}

function Value({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn("text-2xl font-semibold tracking-tight tabular-nums", className)}>{children}</p>;
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 truncate text-xs text-muted-foreground">{children}</p>;
}
