"use client";

import { useState } from "react";
import { FlaskConical, HardDrive, RotateCcw, Timer, Unplug } from "lucide-react";
import { Container } from "@/components/container";
import { Logo } from "@/components/logo";
import { notify } from "@/components/notify";
import { RoleSelect, SpaceSwitch } from "@/components/planner/workspace-controls";
import { ThemeToggle } from "@/components/theme-toggle";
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
import { Button } from "@/components/ui/button";
import { taskStore } from "@/lib/task-store";
import type { Role, SpaceId } from "@/lib/types";

interface WorkspaceProps {
  space: SpaceId;
  onSpaceChange: (space: SpaceId) => void;
  role: Role;
  onRoleChange: (role: Role) => void;
}

/**
 * Logo, space switch, role selector (Team only) and theme toggle.
 * On phones the switch and role move into the page (see `MobileWorkspaceControls`).
 */
export function SiteHeader({ space, onSpaceChange, role, onRoleChange }: WorkspaceProps) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-16 items-center gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Logo />
        <SpaceSwitch value={space} onChange={onSpaceChange} className="hidden md:flex" />
        <div className="ml-auto flex items-center gap-2">
          {space === "team" && <RoleSelect value={role} onChange={onRoleChange} className="hidden md:flex" />}
          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}

export function MobileWorkspaceControls({ space, onSpaceChange, role, onRoleChange }: WorkspaceProps) {
  return (
    <div className="flex flex-col gap-2 md:hidden">
      <SpaceSwitch value={space} onChange={onSpaceChange} className="w-full" />
      {space === "team" && <RoleSelect value={role} onChange={onRoleChange} className="w-full" />}
    </div>
  );
}

const DEMO_FACTS = [
  { icon: Timer, label: "About 1s delay per request" },
  { icon: Unplug, label: "20% of requests fail" },
  { icon: HardDrive, label: "Saved in this browser" },
];

export function SiteFooter() {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <footer className="border-t">
      <Container className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-4">
          <p className="flex items-center gap-2 text-sm font-medium">
            <span className="flex size-6 items-center justify-center rounded-md bg-accent text-accent-foreground">
              <FlaskConical className="size-3.5" />
            </span>
            Demo API
          </p>
          <span aria-hidden className="hidden h-4 w-px bg-border lg:block" />
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            {DEMO_FACTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5">
                <Icon className="size-3.5" />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <Button
          variant="outline"
          className="self-start bg-card text-muted-foreground hover:text-foreground sm:self-auto"
          onClick={() => setConfirmOpen(true)}
        >
          <RotateCcw />
          Reset demo data
        </Button>
      </Container>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <RotateCcw />
            </AlertDialogMedia>
            <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
            <AlertDialogDescription>
              This deletes every task in both Personal and Team from this browser, so you can test from an
              empty start.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                taskStore.reset();
                setConfirmOpen(false);
                notify.success("Demo data cleared", { description: "Both spaces are empty again." });
              }}
            >
              Reset data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </footer>
  );
}
