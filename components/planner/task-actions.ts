"use client";

/**
 * Quick actions (status changes) with toasts. They read the role at call time, so a
 * "Retry" clicked later always uses the role that's selected now.
 */

import { toast } from "sonner";
import { errorMessage, isRetryable } from "@/lib/fake-api";
import { effectiveRole } from "@/lib/permissions";
import { getPreferences } from "@/lib/preferences";
import { taskStore } from "@/lib/task-store";
import { STATUS_LABELS, type SpaceId, type Status } from "@/lib/types";

export function currentRole(space: SpaceId) {
  return effectiveRole(space, getPreferences().teamRole);
}

/** Moves a task to another status right away; rolls back with a "Retry" toast if the API fails. */
export async function moveTask(space: SpaceId, taskId: string, title: string, status: Status) {
  try {
    await taskStore.updateOptimistic(space, currentRole(space), taskId, { status });
  } catch (error) {
    const retryable = isRetryable(error);
    toast.error(`Couldn't move "${title}" to ${STATUS_LABELS[status]}`, {
      id: `move-${taskId}`,
      // Long enough to read and press "Retry".
      duration: 10_000,
      description: retryable ? `${errorMessage(error)} The change was undone.` : errorMessage(error),
      action: retryable
        ? { label: "Retry", onClick: () => void moveTask(space, taskId, title, status) }
        : undefined,
    });
  }
}
