"use client";

/**
 * App notifications on top of sonner. Each toast has a close button; toasts with an
 * action (e.g. "Retry") show it at the end, below a divider, and stay up longer.
 *
 *   notify.success("Task added", { description: "Prepare sprint demo" })
 *   notify.error("Couldn't move task", { description, action: { label: "Retry", onClick } })
 */

import { CircleCheck, Info, RotateCw, TriangleAlert, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Tone = "success" | "error" | "info";

interface NotifyOptions {
  description?: string;
  action?: { label: string; onClick: () => void };
  /** Reuse an id to replace an earlier toast instead of stacking a new one. */
  id?: string;
  duration?: number;
}

const TONES: Record<Tone, { icon: typeof Info; className: string }> = {
  success: { icon: CircleCheck, className: "bg-success/12 text-success" },
  error: { icon: TriangleAlert, className: "bg-destructive/10 text-destructive" },
  info: { icon: Info, className: "bg-accent text-accent-foreground" },
};

function show(tone: Tone, title: string, { description, action, id, duration }: NotifyOptions = {}) {
  return toast.custom(
    (toastId) => (
      <AppToast toastId={toastId} tone={tone} title={title} description={description} action={action} />
    ),
    // Toasts with an action stay long enough to read and press it.
    { id, duration: duration ?? (action ? 10_000 : 4_000) },
  );
}

export const notify = {
  success: (title: string, options?: NotifyOptions) => show("success", title, options),
  error: (title: string, options?: NotifyOptions) => show("error", title, options),
  info: (title: string, options?: NotifyOptions) => show("info", title, options),
};

function AppToast({
  toastId,
  tone,
  title,
  description,
  action,
}: {
  toastId: string | number;
  tone: Tone;
  title: string;
  description?: string;
  action?: NotifyOptions["action"];
}) {
  const { icon: Icon, className } = TONES[tone];
  const dismiss = () => toast.dismiss(toastId);

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className="w-full overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-md sm:w-(--width)"
    >
      <div className="flex items-start gap-3 py-3 pr-2.5 pl-3.5">
        <span className={cn("mt-px flex size-7 shrink-0 items-center justify-center rounded-full", className)}>
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm leading-5 font-medium break-words">{title}</p>
          {description && <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">{description}</p>}
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Dismiss notification"
          onClick={dismiss}
          className="text-muted-foreground"
        >
          <X />
        </Button>
      </div>
      {action && (
        <div className="flex items-center justify-end gap-2 border-t bg-muted/40 px-3.5 py-2">
          <Button size="sm" variant="ghost" onClick={dismiss}>
            Dismiss
          </Button>
          <Button
            size="sm"
            onClick={() => {
              dismiss();
              action.onClick();
            }}
          >
            <RotateCw />
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
}
