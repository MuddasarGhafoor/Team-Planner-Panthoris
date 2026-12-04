"use client";

import { useState } from "react";
import { Loader2, RotateCw, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { errorMessage, isRetryable } from "@/lib/fake-api";
import type { Task } from "@/lib/types";

/** Asks before deleting, waits for the fake API, and offers "Try again" if it fails. */
export function DeleteTaskDialog({
  open,
  onOpenChange,
  task,
  spaceLabel,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  spaceLabel: string;
  onConfirm: (task: Task) => Promise<void>;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<{ message: string; retryable: boolean } | null>(null);

  async function confirm() {
    if (!task) return;
    setError(null);
    setDeleting(true);
    try {
      await onConfirm(task);
    } catch (err) {
      setError({ message: errorMessage(err), retryable: isRetryable(err) });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (deleting) return;
        if (!next) setError(null);
        onOpenChange(next);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete this task?</AlertDialogTitle>
          <AlertDialogDescription>
            &ldquo;{task?.title}&rdquo; will be removed from {spaceLabel}. This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm">
            <span className="font-medium text-destructive">Couldn&apos;t delete. </span>
            <span className="text-muted-foreground">{error.message}</span>
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleting || (error !== null && !error.retryable)}
            onClick={() => void confirm()}
          >
            {deleting ? <Loader2 className="animate-spin" /> : error?.retryable && <RotateCw />}
            {deleting ? "Deleting..." : error?.retryable ? "Try again" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
