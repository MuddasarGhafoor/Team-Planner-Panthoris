"use client";

import { Plus, User, Users } from "lucide-react";
import { ROLE_ICONS } from "@/components/planner/workspace-controls";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ROLE_LABELS, SPACES, type Role, type SpaceId } from "@/lib/types";

/** Page title for the active space, plus the "New task" button. */
export function SpaceHeader({
  space,
  canCreate,
  ready,
  onCreate,
}: {
  space: SpaceId;
  canCreate: boolean;
  /** Tasks have loaded (the limit can be checked). */
  ready: boolean;
  onCreate: () => void;
}) {
  const Icon = space === "team" ? Users : User;
  const buttonProps = {
    onClick: onCreate,
    disabled: !canCreate || !ready,
    "aria-keyshortcuts": "N",
    className: "h-9 gap-1.5 px-4 shadow-sm",
  };
  const content = (
    <>
      <Plus strokeWidth={2.25} />
      New task
    </>
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Icon className="size-4" />
          {space === "team" ? "Shared space" : "Private space"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{SPACES[space].label}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{SPACES[space].description}</p>
      </div>
      {canCreate ? (
        <Tooltip>
          <TooltipTrigger render={<Button {...buttonProps} />}>{content}</TooltipTrigger>
          <TooltipContent className="gap-2">
            Add a task
            <kbd className="rounded border border-background/25 px-1 font-mono text-[10px] leading-4">N</kbd>
          </TooltipContent>
        </Tooltip>
      ) : (
        // Disabled buttons don't get pointer events, so the tooltip sits on a wrapper.
        <Tooltip>
          <TooltipTrigger render={<span tabIndex={0} className="self-start rounded-lg sm:self-auto" />}>
            <Button {...buttonProps}>{content}</Button>
          </TooltipTrigger>
          <TooltipContent>Guests can only view tasks</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

const NOTICES: Record<Exclude<Role, "owner">, string> = {
  member: "You can add, edit and complete tasks. Only the owner can delete them.",
  guest: "You can view tasks but not change them. Switch role to Owner or Member to edit.",
};

/** Explains what the current Team role can do. Nothing is shown for the owner. */
export function PermissionNotice({ role }: { role: Role }) {
  if (role === "owner") return null;
  const Icon = ROLE_ICONS[role];
  return (
    <div role="status" className="flex items-start gap-3 rounded-xl border bg-card px-4 py-3 text-sm">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
        <Icon className="size-4" />
      </span>
      <p className="pt-0.5">
        <span className="font-medium">Viewing as {ROLE_LABELS[role]}.</span>{" "}
        <span className="text-muted-foreground">{NOTICES[role]}</span>
      </p>
    </div>
  );
}
