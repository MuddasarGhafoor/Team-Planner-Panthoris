"use client";

import { useSyncExternalStore } from "react";
import { todayKey } from "@/lib/dates";

function subscribeToClock(onChange: () => void) {
  // Re-check every minute so "Due today" rolls over at midnight.
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

/** Today's date ("YYYY-MM-DD") in the visitor's timezone, or null during server rendering. */
export function useToday() {
  return useSyncExternalStore(subscribeToClock, todayKey, () => null);
}

const PHONE_QUERY = "(max-width: 767px)";

function subscribeToViewport(onChange: () => void) {
  const media = window.matchMedia(PHONE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** True on phone-sized screens (below Tailwind's `md`). False during server rendering. */
export function useIsPhone() {
  return useSyncExternalStore(
    subscribeToViewport,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}
