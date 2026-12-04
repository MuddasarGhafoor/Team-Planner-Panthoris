"use client";

/**
 * Client-side cache of each space's tasks, kept in sync with the fake API.
 *
 * - Each space loads once and keeps its own state, so switching spaces never mixes tasks.
 * - Status changes are optimistic: the card moves at once and moves back if the request fails.
 * - Creating, editing and deleting wait for the API, so their dialogs can show the result.
 *
 * Components read it with `useTaskStore()`.
 */

import { useSyncExternalStore } from "react";
import * as api from "@/lib/fake-api";
import type { Role, SpaceId, Task, TaskInput } from "@/lib/types";

export type LoadStatus = "idle" | "loading" | "error" | "ready";

export interface SpaceState {
  status: LoadStatus;
  tasks: Task[];
  error: string | null;
  /** Requests in flight per task id (a card shows a spinner while above 0). */
  pending: Record<string, number>;
}

export type StoreState = Record<SpaceId, SpaceState>;

const emptySpace: SpaceState = { status: "idle", tasks: [], error: null, pending: {} };
const SERVER_STATE: StoreState = { personal: emptySpace, team: emptySpace };

let state: StoreState = SERVER_STATE;
const listeners = new Set<() => void>();
/** Increases with every load, so a slow, outdated response can't overwrite a newer one. */
const loadIds: Record<SpaceId, number> = { personal: 0, team: 0 };

function setSpace(space: SpaceId, update: (current: SpaceState) => SpaceState) {
  state = { ...state, [space]: update(state[space]) };
  listeners.forEach((listener) => listener());
}

function replaceTask(space: SpaceId, id: string, next: Task | ((current: Task) => Task)) {
  setSpace(space, (s) => ({
    ...s,
    tasks: s.tasks.map((task) =>
      task.id === id ? (typeof next === "function" ? next(task) : next) : task,
    ),
  }));
}

function trackPending(space: SpaceId, id: string, change: 1 | -1) {
  setSpace(space, (s) => {
    const count = (s.pending[id] ?? 0) + change;
    const pending = { ...s.pending };
    if (count > 0) pending[id] = count;
    else delete pending[id];
    return { ...s, pending };
  });
}

function findTask(space: SpaceId, id: string) {
  const task = state[space].tasks.find((t) => t.id === id);
  if (!task) throw new api.ApiError("NOT_FOUND", "This task no longer exists.");
  return task;
}

export const taskStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot: () => state,
  getServerSnapshot: () => SERVER_STATE,

  async load(space: SpaceId) {
    const loadId = ++loadIds[space];
    setSpace(space, (s) => ({ ...s, status: "loading", error: null }));
    try {
      const tasks = await api.listTasks(space);
      if (loadId !== loadIds[space]) return;
      setSpace(space, (s) => ({ ...s, status: "ready", tasks, error: null }));
    } catch (error) {
      if (loadId !== loadIds[space]) return;
      setSpace(space, (s) => ({ ...s, status: "error", error: api.errorMessage(error) }));
    }
  },

  /** Loads a space the first time it's shown. */
  ensureLoaded(space: SpaceId) {
    if (state[space].status === "idle") void taskStore.load(space);
  },

  async create(space: SpaceId, role: Role, input: TaskInput) {
    const task = await api.createTask(space, role, input);
    setSpace(space, (s) => ({ ...s, tasks: [...s.tasks, task] }));
    return task;
  },

  async createMany(space: SpaceId, role: Role, inputs: TaskInput[]) {
    const tasks = await api.createTasks(space, role, inputs);
    setSpace(space, (s) => ({ ...s, tasks: [...s.tasks, ...tasks] }));
    return tasks;
  },

  /** Saves edits from the form and waits for the API before showing them. */
  async update(space: SpaceId, role: Role, id: string, patch: Partial<TaskInput>) {
    trackPending(space, id, 1);
    try {
      const saved = await api.updateTask(space, role, id, patch);
      replaceTask(space, id, saved);
      return saved;
    } finally {
      trackPending(space, id, -1);
    }
  },

  /** Shows the change at once, then rolls it back if the API call fails. */
  async updateOptimistic(space: SpaceId, role: Role, id: string, patch: Partial<TaskInput>) {
    const before = findTask(space, id);
    const optimistic: Task = { ...before, ...patch };
    replaceTask(space, id, optimistic);
    trackPending(space, id, 1);
    try {
      const saved = await api.updateTask(space, role, id, patch);
      // Only apply the server copy if nothing newer happened to this task meanwhile.
      replaceTask(space, id, (current) => (current === optimistic ? saved : current));
      return saved;
    } catch (error) {
      replaceTask(space, id, (current) => (current === optimistic ? before : current));
      throw error;
    } finally {
      trackPending(space, id, -1);
    }
  },

  async remove(space: SpaceId, role: Role, id: string) {
    trackPending(space, id, 1);
    try {
      await api.deleteTask(space, role, id);
      setSpace(space, (s) => ({ ...s, tasks: s.tasks.filter((task) => task.id !== id) }));
    } finally {
      trackPending(space, id, -1);
    }
  },

  /** Clears every saved task in both spaces (the "Reset demo data" button). */
  reset() {
    api.clearAllTasks();
    for (const space of ["personal", "team"] as const) {
      loadIds[space] += 1;
      setSpace(space, () => ({ ...emptySpace, status: "ready" }));
    }
  },
};

export function useTaskStore() {
  return useSyncExternalStore(taskStore.subscribe, taskStore.getSnapshot, taskStore.getServerSnapshot);
}
