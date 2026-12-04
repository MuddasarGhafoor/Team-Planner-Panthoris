/** Shared types and constants for the planner. */

export type SpaceId = "personal" | "team";
export type Status = "todo" | "doing" | "done";
export type Role = "owner" | "member" | "guest";

export interface Task {
  id: string;
  title: string;
  /** Calendar day in local time, "YYYY-MM-DD". */
  dueDate: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

/** What a person types into the task form. */
export interface TaskInput {
  title: string;
  dueDate: string;
  status: Status;
}

/** Free plan limit: tasks allowed in each space. */
export const TASK_LIMIT = 5;

export const TITLE_MAX_LENGTH = 120;

export const SPACES: Record<SpaceId, { label: string; description: string }> = {
  personal: {
    label: "Personal",
    description: "Private to you. You have full access here.",
  },
  team: {
    label: "Team",
    description: "Shared with your team. What you can do depends on your role.",
  },
};

export const STATUSES: Status[] = ["todo", "doing", "done"];

export const STATUS_LABELS: Record<Status, string> = {
  todo: "To do",
  doing: "Doing",
  done: "Done",
};

export const ROLES: Role[] = ["owner", "member", "guest"];

export const ROLE_LABELS: Record<Role, string> = {
  owner: "Owner",
  member: "Member",
  guest: "Guest",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  owner: "Can do everything",
  member: "Can add, edit and complete, but not delete",
  guest: "Can only view",
};
