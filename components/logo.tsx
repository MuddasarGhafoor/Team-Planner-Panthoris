import { cn } from "@/lib/utils";

/**
 * Two stacked cards (Personal and Team) with a check on the front one.
 * Drawn with theme tokens, so it follows light and dark mode.
 * The favicon (`app/icon.svg`) is the same shape with fixed colors.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden className={cn("size-7", className)}>
      <rect x="10" y="2" width="20" height="20" rx="5" className="fill-primary/25" />
      <rect
        x="2"
        y="10"
        width="20"
        height="20"
        rx="5"
        strokeWidth="2"
        className="fill-primary stroke-background"
      />
      <path
        d="M7.5 20.5l3.2 3.2 6-6.4"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary-foreground"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className="size-8" />
      <span className="text-lg font-semibold tracking-tight">Team Planner</span>
    </span>
  );
}
