"use client";

import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, FlaskConical, Rocket } from "lucide-react";
import { motion } from "motion/react";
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

const ALTERNATIVES = [
  "Delete a task you no longer need to make room.",
  `Use the other space. Each one has its own ${TASK_LIMIT} tasks.`,
  "Clear everything with “Reset demo data” in the footer.",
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
        {/* Rendered only while open, so it always starts on the plans step. */}
        <UpgradeSteps spaceLabel={spaceLabel} isOwner={isOwner} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function UpgradeSteps({
  spaceLabel,
  isOwner,
  onClose,
}: {
  spaceLabel: string;
  isOwner: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState<"plans" | "demo">("plans");

  return (
    <motion.div
      key={step}
      initial={{ opacity: 0, x: step === "demo" ? 12 : -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="grid gap-4"
    >
      {step === "plans" ? (
        <>
          <DialogHeader>
            <IconTile>
              <Rocket className="size-5" />
            </IconTile>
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
                  className={cn("rounded-xl border", pro ? "border-primary/40 bg-accent/40" : "bg-card")}
                >
                  <div className="flex items-baseline justify-between border-b px-4 py-3">
                    <p className="font-semibold">{plan.name}</p>
                    <p className="text-sm">
                      <span className="font-semibold">{plan.price}</span>{" "}
                      <span className="text-muted-foreground">{plan.note}</span>
                    </p>
                  </div>
                  <ul className="grid gap-2 px-4 py-3 text-sm text-muted-foreground">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        {/* Pinned to the first line, even when the text wraps. */}
                        <Check
                          className={cn("mt-0.5 size-4 shrink-0", pro ? "text-primary" : "text-muted-foreground")}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              {isOwner ? "Not now" : "Got it"}
            </Button>
            {isOwner && (
              <Button onClick={() => setStep("demo")}>
                Upgrade to Pro
                <ArrowUpRight />
              </Button>
            )}
          </DialogFooter>
        </>
      ) : (
        <>
          <DialogHeader>
            <IconTile>
              <FlaskConical className="size-5" />
            </IconTile>
            <DialogTitle className="text-lg">Upgrades aren&apos;t part of this demo</DialogTitle>
            <DialogDescription>
              Team Planner is a frontend test project, so there is no checkout and nothing is charged. In a real
              product, this button would open checkout for the Pro plan.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border bg-muted/40">
            <p className="border-b px-4 py-2.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              To keep testing
            </p>
            <ul className="grid gap-2 px-4 py-3 text-sm">
              {ALTERNATIVES.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setStep("plans")}>
              <ArrowLeft />
              Back to plans
            </Button>
            <Button onClick={onClose}>Got it</Button>
          </DialogFooter>
        </>
      )}
    </motion.div>
  );
}

function IconTile({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
      {children}
    </div>
  );
}
