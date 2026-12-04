"use client";

import { Crown, Eye, PencilLine, User, Users } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLES, SPACES, type Role, type SpaceId } from "@/lib/types";
import { cn } from "@/lib/utils";

const SPACE_ICONS: Record<SpaceId, typeof User> = { personal: User, team: Users };

export const ROLE_ICONS: Record<Role, typeof Crown> = { owner: Crown, member: PencilLine, guest: Eye };

/** Personal / Team switch. Each space has its own tasks. */
export function SpaceSwitch({
  value,
  onChange,
  counts,
  className,
}: {
  value: SpaceId;
  onChange: (space: SpaceId) => void;
  /** Task count per space, once loaded. */
  counts: Partial<Record<SpaceId, number>>;
  className?: string;
}) {
  return (
    <ToggleGroup
      aria-label="Space"
      spacing={1}
      value={[value]}
      // Clicking the active space would unpress it; ignore that so one is always selected.
      onValueChange={(next) => {
        const space = next[0];
        if (space === "personal" || space === "team") onChange(space);
      }}
      className={cn("rounded-lg border bg-muted p-0.5", className)}
    >
      {(Object.keys(SPACES) as SpaceId[]).map((space) => {
        const Icon = SPACE_ICONS[space];
        const count = counts[space];
        return (
          <ToggleGroupItem
            key={space}
            value={space}
            className="h-8 flex-1 gap-2 px-3 text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
          >
            <Icon />
            {SPACES[space].label}
            {count !== undefined && (
              <span className="min-w-5 rounded-full bg-muted px-1.5 text-center text-xs tabular-nums text-muted-foreground">
                {count}
              </span>
            )}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}

const ROLE_ITEMS = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }));

/** Lets testers switch between the three Team roles. */
export function RoleSelect({
  value,
  onChange,
  className,
}: {
  value: Role;
  onChange: (role: Role) => void;
  className?: string;
}) {
  return (
    <Select
      value={value}
      items={ROLE_ITEMS}
      onValueChange={(next) => {
        if (next) onChange(next as Role);
      }}
    >
      <SelectTrigger aria-label="Your role in the Team space" className={cn("h-9! gap-2", className)}>
        <span className="text-muted-foreground">Role</span>
        <SelectValue>
          {(role: Role) => {
            const Icon = ROLE_ICONS[role];
            return (
              <>
                <Icon className="text-muted-foreground" />
                {ROLE_LABELS[role]}
              </>
            );
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="end" alignItemWithTrigger={false} className="w-76">
        <SelectGroup>
          <SelectLabel>Switch role to test permissions</SelectLabel>
          {ROLES.map((role) => {
            const Icon = ROLE_ICONS[role];
            return (
              <SelectItem key={role} value={role} className="py-1.5">
                <Icon className="mt-0.5 self-start text-muted-foreground" />
                <span className="flex flex-col">
                  <span className="font-medium">{ROLE_LABELS[role]}</span>
                  <span className="text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</span>
                </span>
              </SelectItem>
            );
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
