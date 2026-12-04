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
      <Tile icon={ListTodo} label="Tasks used" loading={loading}>
        {s && (
          <>
            <Value>
              {s.total}
              <span className="text-base font-normal text-muted-foreground">/{TASK_LIMIT}</span>
            </Value>
            <Progress
              value={(s.total / TASK_LIMIT) * 100}
              aria-label={`${s.total} of ${TASK_LIMIT} tasks used`}
              className="mt-2.5 **:data-[slot=progress-indicator]:bg-primary"
            />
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
          </>
        )}
      </Tile>
      <Tile icon={CircleDashed} label="Doing" loading={loading}>
        {s && (
          <>
            <Value>{s.doing}</Value>
            <Hint>{s.todo} still to do</Hint>
          </>
        )}
      </Tile>
      <Tile icon={CircleCheck} label="Done" loading={loading}>
        {s && (
          <>
            <Value>{s.done}</Value>
            <Hint>{s.total > 0 ? `${donePercent}% complete` : "Nothing yet"}</Hint>
          </>
        )}
      </Tile>
      <Tile icon={CircleAlert} label="Overdue" loading={loading} alert={!!s && s.overdue > 0}>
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
  label,
  loading,
  alert,
  children,
}: {
  icon: typeof ListTodo;
  label: string;
  loading: boolean;
  alert?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card p-3 sm:p-4">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm">
        <Icon className={cn("size-3.5 sm:size-4", alert && "text-destructive")} />
        {label}
      </dt>
      <dd className="mt-1.5">
        {loading ? (
          <>
            <Skeleton className="h-7 w-12" />
            <Skeleton className="mt-2.5 h-3 w-24" />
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
  return <p className="mt-1.5 truncate text-xs text-muted-foreground">{children}</p>;
}
