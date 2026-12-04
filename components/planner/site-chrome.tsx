"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Container } from "@/components/container";
import { Logo } from "@/components/logo";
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
  counts: Partial<Record<SpaceId, number>>;
}

/**
 * Logo, space switch, role selector (Team only) and theme toggle.
 * On phones the switch and role move into the page (see `MobileWorkspaceControls`).
 */
export function SiteHeader({ space, onSpaceChange, role, onRoleChange, counts }: WorkspaceProps) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-16 items-center gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Logo />
        <SpaceSwitch value={space} onChange={onSpaceChange} counts={counts} className="hidden md:flex" />
        <div className="ml-auto flex items-center gap-2">
          {space === "team" && <RoleSelect value={role} onChange={onRoleChange} className="hidden md:flex" />}
          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}

export function MobileWorkspaceControls({ space, onSpaceChange, role, onRoleChange, counts }: WorkspaceProps) {
  return (
    <div className="flex flex-col gap-2 md:hidden">
      <SpaceSwitch value={space} onChange={onSpaceChange} counts={counts} className="w-full" />
      {space === "team" && <RoleSelect value={role} onChange={onRoleChange} className="w-full" />}
    </div>
  );
}

export function SiteFooter() {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <footer className="border-t">
      <Container className="flex flex-col gap-3 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl">
          Demo API: every request takes about 1 second and fails 20% of the time. Tasks are saved in this
          browser, so they stay after a refresh.
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2.5 self-start text-muted-foreground sm:ml-0 sm:self-auto"
          onClick={() => setConfirmOpen(true)}
        >
          <RotateCcw />
          Reset demo data
        </Button>
      </Container>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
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
                toast.success("Demo data cleared");
              }}
            >
              Reset
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </footer>
  );
}
