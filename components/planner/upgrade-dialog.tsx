"use client";

import { ArrowUpRight, Check, Rocket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TASK_LIMIT } from "@/lib/types";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    note: "Your plan",
    features: [`${TASK_LIMIT} tasks per space`, "Personal and Team spaces", "Owner, Member and Guest roles"],
  },
  {
    name: "Pro",
    price: "$8",
    note: "per month",
    features: ["Unlimited tasks", "Everything in Free", "Priority support"],
  },
];

/** Shown when someone tries to add a 6th task to a space. */
export function UpgradeDialog({
  open,
  onOpenChange,
  spaceLabel,
  isOwner,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  spaceLabel: string;
  /** Only the owner can upgrade; members are asked to contact them. */
  isOwner: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Rocket className="size-5" />
          </div>
          <DialogTitle className="text-lg">Upgrade to add more tasks</DialogTitle>
          <DialogDescription>
            {spaceLabel} already has {TASK_LIMIT} of {TASK_LIMIT} tasks, the most the free plan allows.{" "}
            {isOwner
              ? "Upgrade to Pro for unlimited tasks, or delete a task to make room."
              : "Only the team owner can upgrade. Ask them to switch to Pro."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          {PLANS.map((plan) => {
            const pro = plan.name === "Pro";
            return (
              <div
                key={plan.name}
                className={cn("rounded-xl border p-4", pro ? "border-primary/40 bg-accent/40" : "bg-card")}
              >
                <div className="flex items-baseline justify-between">
                  <p className="font-semibold">{plan.name}</p>
                  <p className="text-sm">
                    <span className="font-semibold">{plan.price}</span>{" "}
                    <span className="text-muted-foreground">{plan.note}</span>
                  </p>
                </div>
                <ul className="mt-3 grid gap-1.5 text-sm text-muted-foreground">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <Check className={cn("size-4 shrink-0", pro ? "text-primary" : "text-muted-foreground")} />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {isOwner ? "Not now" : "Got it"}
          </Button>
          {isOwner && (
            <Button
              onClick={() => {
                onOpenChange(false);
                toast.info("Payments aren't part of this demo", {
                  description: "In a real app this would open checkout.",
                });
              }}
            >
              Upgrade to Pro
              <ArrowUpRight />
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
