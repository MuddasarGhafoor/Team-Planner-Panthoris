/**
 * A fake backend that keeps tasks in localStorage.
 *
 * Every call waits about 1 second and fails 20% of the time, like a slow, unreliable
 * network. It also checks roles and the free plan limit itself, the way a real server
 * would, so the rules hold even if the UI is bypassed.
 *
 * Each space has its own storage key, so Personal and Team tasks never mix.
 */

import { permissionsFor } from "@/lib/permissions";
import {
  STATUSES,
  TASK_LIMIT,
  TITLE_MAX_LENGTH,
  type Role,
  type SpaceId,
  type Task,
  type TaskInput,
} from "@/lib/types";

const DELAY_MS = 1000;
const FAILURE_RATE = 0.2;
const storageKey = (space: SpaceId) => `team-planner:v1:tasks:${space}`;

export type ApiErrorCode = "NETWORK" | "FORBIDDEN" | "LIMIT_REACHED" | "NOT_FOUND" | "INVALID";

export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Only network errors are worth retrying; the others will fail the same way again. */
export function isRetryable(error: unknown) {
  return !(error instanceof ApiError) || error.code === "NETWORK";
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return "Something went wrong. Please try again.";
}

/** Simulates the trip to the server: the delay, then a 1 in 5 chance of failing. */
async function simulateNetwork() {
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  if (Math.random() < FAILURE_RATE) {
    throw new ApiError("NETWORK", "The server didn't respond. Please try again.");
  }
}

function readTasks(space: SpaceId): Task[] {
  try {
    const raw = localStorage.getItem(storageKey(space));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Task[]) : [];
  } catch {
    return [];
  }
}

function writeTasks(space: SpaceId, tasks: Task[]) {
  try {
    localStorage.setItem(storageKey(space), JSON.stringify(tasks));
  } catch {
    throw new ApiError("NETWORK", "Couldn't save. Your browser storage may be full or blocked.");
  }
}

function validate(input: Partial<TaskInput>) {
  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) throw new ApiError("INVALID", "Give the task a title.");
    if (title.length > TITLE_MAX_LENGTH) {
      throw new ApiError("INVALID", `Keep the title under ${TITLE_MAX_LENGTH} characters.`);
    }
  }
  if (input.dueDate !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) {
    throw new ApiError("INVALID", "Pick a due date.");
  }
  if (input.status !== undefined && !STATUSES.includes(input.status)) {
    throw new ApiError("INVALID", "Pick a valid status.");
  }
}

function forbidden(message: string): never {
  throw new ApiError("FORBIDDEN", message);
}

function limitReached(): never {
  throw new ApiError(
    "LIMIT_REACHED",
    `The free plan allows ${TASK_LIMIT} tasks per space. Upgrade to add more.`,
  );
}

/** Wipes both spaces right away (for the "Reset demo data" button, not a simulated request). */
export function clearAllTasks() {
  try {
    localStorage.removeItem(storageKey("personal"));
    localStorage.removeItem(storageKey("team"));
  } catch {
    // Storage blocked: nothing was saved anyway.
  }
}

export async function listTasks(space: SpaceId): Promise<Task[]> {
  await simulateNetwork();
  return readTasks(space);
}

export async function createTask(space: SpaceId, role: Role, input: TaskInput): Promise<Task> {
  await simulateNetwork();
  if (!permissionsFor(role).canCreate) forbidden("Guests can't add tasks.");
  validate(input);

  const tasks = readTasks(space);
  if (tasks.length >= TASK_LIMIT) limitReached();

  const now = new Date().toISOString();
  const task: Task = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    dueDate: input.dueDate,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  };
  writeTasks(space, [...tasks, task]);
  return task;
}

/** Adds several tasks in one request (used by "Add sample tasks"). */
export async function createTasks(space: SpaceId, role: Role, inputs: TaskInput[]): Promise<Task[]> {
  await simulateNetwork();
  if (!permissionsFor(role).canCreate) forbidden("Guests can't add tasks.");
  inputs.forEach(validate);

  const tasks = readTasks(space);
  if (tasks.length + inputs.length > TASK_LIMIT) limitReached();

  const now = new Date().toISOString();
  const created = inputs.map<Task>((input) => ({
    id: crypto.randomUUID(),
    title: input.title.trim(),
    dueDate: input.dueDate,
    status: input.status,
    createdAt: now,
    updatedAt: now,
  }));
  writeTasks(space, [...tasks, ...created]);
  return created;
}

export async function updateTask(
  space: SpaceId,
  role: Role,
  id: string,
  patch: Partial<TaskInput>,
): Promise<Task> {
  await simulateNetwork();
  const permissions = permissionsFor(role);
  const editsDetails = patch.title !== undefined || patch.dueDate !== undefined;
  if (editsDetails && !permissions.canEdit) forbidden("Guests can't edit tasks.");
  if (patch.status !== undefined && !permissions.canChangeStatus) {
    forbidden("Guests can't change a task's status.");
  }
  validate(patch);

  const tasks = readTasks(space);
  const current = tasks.find((task) => task.id === id);
  if (!current) throw new ApiError("NOT_FOUND", "This task no longer exists.");

  const updated: Task = {
    ...current,
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : current.title,
    updatedAt: new Date().toISOString(),
  };
  writeTasks(
    space,
    tasks.map((task) => (task.id === id ? updated : task)),
  );
  return updated;
}

export async function deleteTask(space: SpaceId, role: Role, id: string): Promise<void> {
  await simulateNetwork();
  if (!permissionsFor(role).canDelete) forbidden("Only the owner can delete tasks.");

  const tasks = readTasks(space);
  if (!tasks.some((task) => task.id === id)) {
    throw new ApiError("NOT_FOUND", "This task no longer exists.");
  }
  writeTasks(
    space,
    tasks.filter((task) => task.id !== id),
  );
}
