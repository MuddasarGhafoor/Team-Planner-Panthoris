"use client";

import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToday } from "@/hooks/use-client-values";
import { formatDateKeyLong, fromDateKey, shiftDateKey, toDateKey } from "@/lib/dates";
import { cn } from "@/lib/utils";

/**
 * A button that opens the calendar in its own small box, centered on the screen (on top of
 * the task dialog), so it always fits whatever the screen height. Value is "YYYY-MM-DD".
 */
export function DatePicker({
  id,
  value,
  onChange,
  invalid,
  describedBy,
  disabled,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const today = useToday();
  const selected = value ? fromDateKey(value) : undefined;

  function pick(next: string) {
    onChange(next);
    setOpen(false);
  }

  const quickPicks = today
    ? [
        { label: "Today", value: today },
        { label: "Tomorrow", value: shiftDateKey(today, 1) },
        { label: "Next week", value: shiftDateKey(today, 7) },
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className="h-9 w-full justify-start bg-card px-3 font-normal"
          />
        }
      >
        <CalendarDays className="text-muted-foreground" />
        {value ? formatDateKeyLong(value) : <span className="text-muted-foreground">Pick a date</span>}
        <ChevronDown className="ml-auto text-muted-foreground" />
      </DialogTrigger>

      {/* Same width as the task dialog, so it fully covers it instead of blending in. */}
      <DialogContent className="gap-0 overflow-hidden p-0 shadow-lg sm:max-w-md">
        <DialogHeader className="gap-0.5 border-b px-4 py-3.5 pr-12">
          <DialogTitle>Due date</DialogTitle>
          <DialogDescription>{value ? formatDateKeyLong(value) : "No date picked yet"}</DialogDescription>
        </DialogHeader>
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          weekStartsOn={1}
          onSelect={(date) => {
            if (date) pick(toDateKey(date));
          }}
          // Full width: day columns spread evenly, each day stays a square button.
          className="w-full bg-transparent px-4 py-3 [--cell-size:--spacing(10)]"
          classNames={{
            root: "w-full",
            week: "mt-1 flex w-full",
            day: "group/day relative flex-1 p-0 text-center select-none",
            day_button: "mx-auto w-(--cell-size) min-w-0",
            today: "[&>button]:bg-muted [&>button]:font-medium [&>button]:text-foreground",
          }}
        />
        <div className="flex gap-2 border-t bg-muted/40 px-4 py-3">
          {quickPicks.map((option) => (
            <Button
              key={option.label}
              type="button"
              size="sm"
              variant={option.value === value ? "secondary" : "ghost"}
              className={cn("flex-1", option.value === value && "font-semibold")}
              onClick={() => pick(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
