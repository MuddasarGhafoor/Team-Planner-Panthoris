import type { Role, SpaceId } from "@/lib/types";

export interface Permissions {
  canCreate: boolean;
  canEdit: boolean;
  /** Complete a task or change its status (checkbox, menu, drag). */
  canChangeStatus: boolean;
  canDelete: boolean;
}

const BY_ROLE: Record<Role, Permissions> = {
  owner: { canCreate: true, canEdit: true, canChangeStatus: true, canDelete: true },
  member: { canCreate: true, canEdit: true, canChangeStatus: true, canDelete: false },
  guest: { canCreate: false, canEdit: false, canChangeStatus: false, canDelete: false },
};

/** Roles only exist in the Team space. In Personal you are always the owner. */
export function effectiveRole(space: SpaceId, teamRole: Role): Role {
  return space === "personal" ? "owner" : teamRole;
}

export function permissionsFor(role: Role): Permissions {
  return BY_ROLE[role];
}
