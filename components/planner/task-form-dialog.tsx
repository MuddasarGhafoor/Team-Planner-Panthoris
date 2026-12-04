"use client";

import { useState } from "react";
import { Loader2, RotateCw, TriangleAlert } from "lucide-react";
import { DatePicker } from "@/components/planner/date-picker";
import { StatusDot } from "@/components/planner/badges";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { errorMessage, isRetryable } from "@/lib/fake-api";
import { STATUS_LABELS, STATUSES, TITLE_MAX_LENGTH, type Status, type Task, type TaskInput } from "@/lib/types";

export interface TaskFormConfig {
  mode: "create" | "edit";
  /** The task being edited (edit mode). */
  task?: Task;
  /** Starting values for a new task. */
  defaults: TaskInput;
  /** Changes on every open, so the form starts fresh. */
  key: number;
}

type FieldErrors = Partial<Record<"title" | "dueDate", string>>;

/**
 * Add / edit form. It waits for the fake API: the button shows "Saving..." and, if the
 * request fails, the error appears inside the dialog with a "Try again" button.
 */
export function TaskFormDialog({
  open,
  onOpenChange,
  config,
  spaceLabel,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: TaskFormConfig;
  spaceLabel: string;
  onSubmit: (input: TaskInput) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Stay open while saving, so the result (or error) is always seen.
        if (!saving) onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md" showCloseButton={!saving}>
        <TaskForm
          key={config.key}
          config={config}
          spaceLabel={spaceLabel}
          saving={saving}
          setSaving={setSaving}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({
  config,
  spaceLabel,
  saving,
  setSaving,
  onSubmit,
  onCancel,
}: {
  config: TaskFormConfig;
  spaceLabel: string;
  saving: boolean;
  setSaving: (saving: boolean) => void;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancel: () => void;
}) {
  const initial = config.task ?? config.defaults;
  const [title, setTitle] = useState(initial.title);
  const [dueDate, setDueDate] = useState(initial.dueDate);
  const [status, setStatus] = useState<Status>(initial.status);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [requestError, setRequestError] = useState<{ message: string; retryable: boolean } | null>(null);

  const isEdit = config.mode === "edit";

  async function save() {
    const errors: FieldErrors = {};
    if (!title.trim()) errors.title = "Give the task a title.";
    if (!dueDate) errors.dueDate = "Pick a due date.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setRequestError(null);
    setSaving(true);
    try {
      await onSubmit({ title: title.trim(), dueDate, status });
    } catch (error) {
      setRequestError({ message: errorMessage(error), retryable: isRetryable(error) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      className="grid gap-5"
    >
      <DialogHeader>
        <DialogTitle>{isEdit ? "Edit task" : "New task"}</DialogTitle>
        <DialogDescription>
          {isEdit ? `Update this task in ${spaceLabel}.` : `Add a task to ${spaceLabel}.`}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="task-title">Title</Label>
          <span className="text-xs tabular-nums text-muted-foreground">
            {title.length}/{TITLE_MAX_LENGTH}
          </span>
        </div>
        <Input
          id="task-title"
          autoFocus
          autoComplete="off"
          placeholder="e.g. Prepare sprint demo"
          value={title}
          maxLength={TITLE_MAX_LENGTH}
          disabled={saving}
          aria-invalid={fieldErrors.title ? true : undefined}
          aria-describedby={fieldErrors.title ? "task-title-error" : undefined}
          onChange={(event) => {
            setTitle(event.target.value);
            if (fieldErrors.title) setFieldErrors((e) => ({ ...e, title: undefined }));
          }}
          className="h-9"
        />
        {fieldErrors.title && (
          <p id="task-title-error" className="text-xs text-destructive">
            {fieldErrors.title}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="task-due">Due date</Label>
        <DatePicker
          id="task-due"
          value={dueDate}
          invalid={!!fieldErrors.dueDate}
          describedBy={fieldErrors.dueDate ? "task-due-error" : undefined}
          onChange={(next) => {
            setDueDate(next);
            if (fieldErrors.dueDate) setFieldErrors((e) => ({ ...e, dueDate: undefined }));
          }}
        />
        {fieldErrors.dueDate && (
          <p id="task-due-error" className="text-xs text-destructive">
            {fieldErrors.dueDate}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label id="task-status-label">Status</Label>
        <ToggleGroup
          aria-labelledby="task-status-label"
          spacing={1}
          value={[status]}
          disabled={saving}
          onValueChange={(next) => {
            const value = next[0];
            if (value) setStatus(value as Status);
          }}
          className="w-full rounded-lg border bg-muted p-0.5"
        >
          {STATUSES.map((option) => (
            <ToggleGroupItem
              key={option}
              value={option}
              className="h-8 flex-1 gap-2 text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
            >
              <StatusDot status={option} />
              {STATUS_LABELS[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {requestError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div>
            <p className="font-medium text-destructive">
              {isEdit ? "Couldn't save your changes" : "Couldn't add the task"}
            </p>
            <p className="text-muted-foreground">{requestError.message}</p>
          </div>
        </div>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" /> : requestError?.retryable && <RotateCw />}
          {saving ? "Saving..." : requestError?.retryable ? "Try again" : isEdit ? "Save changes" : "Add task"}
        </Button>
      </DialogFooter>
    </form>
  );
}
