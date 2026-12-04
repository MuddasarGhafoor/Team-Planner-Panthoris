"use client";

import { ClipboardList, ListPlus, Loader2, RotateCw, SearchX, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import type { View } from "@/lib/preferences";
import { STATUSES, TASK_LIMIT } from "@/lib/types";

/** Placeholder shaped like the board or list while the fake API responds. */
export function LoadingState({ view }: { view: View }) {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading tasks
      </p>
      {view === "board" ? (
        <div className="grid gap-4 md:grid-cols-3">
          {STATUSES.map((status) => (
            <div key={status} className="flex flex-col gap-2 rounded-xl border bg-column p-2">
              <Skeleton className="m-1.5 h-5 w-24" />
              {[0, 1].map((card) => (
                <div key={card} className="rounded-lg border bg-card p-3">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="mt-3 h-5 w-20" />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y overflow-hidden rounded-xl border bg-card">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center gap-3 px-4 py-3.5">
              <Skeleton className="size-4 rounded-[4px]" />
              <Skeleton className="h-4 flex-1 sm:max-w-sm" />
              <Skeleton className="hidden h-6 w-20 sm:block" />
              <Skeleton className="hidden h-7 w-24 sm:block" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Empty role="alert" className="min-h-72 border border-solid bg-card">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-10 bg-destructive/10 text-destructive">
          <TriangleAlert className="size-5" />
        </EmptyMedia>
        <EmptyTitle>Couldn&apos;t load tasks</EmptyTitle>
        <EmptyDescription>
          {message} The fake API fails about 1 in 5 requests on purpose.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="lg" onClick={onRetry}>
          <RotateCw />
          Retry
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function EmptyState({
  spaceLabel,
  canCreate,
  onCreate,
  onAddSamples,
  addingSamples,
}: {
  spaceLabel: string;
  canCreate: boolean;
  onCreate: () => void;
  onAddSamples: () => void;
  addingSamples: boolean;
}) {
  return (
    <Empty className="min-h-72 border border-dashed bg-card/50">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-10 bg-accent text-accent-foreground">
          <ClipboardList className="size-5" />
        </EmptyMedia>
        <EmptyTitle>No tasks in {spaceLabel} yet</EmptyTitle>
        <EmptyDescription>
          {canCreate
            ? `Add your first task to get started. The free plan includes ${TASK_LIMIT} tasks per space.`
            : "Nothing to see yet. Tasks added by the owner or members will show up here."}
        </EmptyDescription>
      </EmptyHeader>
      {canCreate && (
        <EmptyContent className="flex-row flex-wrap justify-center gap-2">
          <Button size="lg" onClick={onCreate}>
            New task
          </Button>
          <Button size="lg" variant="outline" onClick={onAddSamples} disabled={addingSamples}>
            {addingSamples ? <Loader2 className="animate-spin" /> : <ListPlus />}
            {addingSamples ? "Adding..." : "Add sample tasks"}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}

export function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <Empty className="min-h-60 border border-solid bg-card">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-10">
          <SearchX className="size-5" />
        </EmptyMedia>
        <EmptyTitle>No matching tasks</EmptyTitle>
        <EmptyDescription>Try a different search or status.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onClear}>
          Clear filters
        </Button>
      </EmptyContent>
    </Empty>
  );
}
