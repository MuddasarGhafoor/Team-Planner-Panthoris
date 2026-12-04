"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToday } from "@/hooks/use-client-values";
import { formatDateKeyLong, fromDateKey, shiftDateKey, toDateKey } from "@/lib/dates";

/** A button that opens a calendar, plus quick picks. Value is "YYYY-MM-DD". */
export function DatePicker({
  id,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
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
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className="h-9 w-full justify-start px-3 font-normal"
          />
        }
      >
        <CalendarDays className="text-muted-foreground" />
        {value ? formatDateKeyLong(value) : <span className="text-muted-foreground">Pick a date</span>}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto gap-0 p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          weekStartsOn={1}
          onSelect={(date) => {
            if (date) pick(toDateKey(date));
          }}
        />
        <div className="flex gap-1.5 border-t p-2">
          {quickPicks.map((option) => (
            <Button
              key={option.label}
              type="button"
              size="sm"
              variant={option.value === value ? "secondary" : "ghost"}
              className="flex-1"
              onClick={() => pick(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
