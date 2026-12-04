"use client";

/**
 * UI preferences (active space, team role, view, sort), saved in localStorage so the
 * page opens the way it was left. Read with `usePreferences()`.
 */

import { useSyncExternalStore } from "react";
import type { SortKey } from "@/lib/tasks";
import { ROLES, type Role, type SpaceId } from "@/lib/types";

export type View = "board" | "list";

export interface Preferences {
  space: SpaceId;
  teamRole: Role;
  /** null = not chosen yet: board on desktop, list on phones. */
  view: View | null;
  sort: SortKey;
}

const STORAGE_KEY = "team-planner:v1:prefs";
const SORTS: SortKey[] = ["due-asc", "due-desc", "newest", "title"];
const DEFAULTS: Preferences = { space: "personal", teamRole: "owner", view: null, sort: "due-asc" };

const listeners = new Set<() => void>();
let cached: Preferences | null = null;

function read(): Preferences {
  if (cached) return cached;
  let saved: Partial<Preferences> = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    // Missing or broken: fall back to the defaults.
  }
  // Keep only valid values, so an old or edited entry can't break the page.
  cached = {
    space: saved.space === "team" ? "team" : "personal",
    teamRole: saved.teamRole && ROLES.includes(saved.teamRole) ? saved.teamRole : DEFAULTS.teamRole,
    view: saved.view === "board" || saved.view === "list" ? saved.view : null,
    sort: saved.sort && SORTS.includes(saved.sort) ? saved.sort : DEFAULTS.sort,
  };
  return cached;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the preferences: re-read them.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cached = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getPreferences() {
  return read();
}

export function setPreferences(patch: Partial<Preferences>) {
  cached = { ...read(), ...patch };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cached));
  } catch {
    // Storage blocked: the change still applies until the page reloads.
  }
  emit();
}

export function usePreferences() {
  return useSyncExternalStore(subscribe, read, () => DEFAULTS);
}
