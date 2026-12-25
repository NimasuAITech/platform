import type { TenantUser, EduRole } from "@nimasu/types";

// ── Platform permission keys ──────────────────────────────────────────────────

export type PlatformAction =
  | "tenant:read"
  | "tenant:update"
  | "tenant:suspend"
  | "tenant:delete"
  | "member:invite"
  | "member:remove"
  | "member:update-role"
  | "billing:read"
  | "billing:update"
  | "module:install"
  | "module:uninstall"
  | "module:configure"
  | "audit:read"
  | "feature-flags:read"
  | "feature-flags:override"
  | "branding:read"
  | "branding:update"
  | "super-admin:impersonate"
  | "super-admin:manage-tenants";

// ── Education permission keys ─────────────────────────────────────────────────

export type EduAction =
  | "edu:people:read"
  | "edu:people:create"
  | "edu:people:update"
  | "edu:people:delete"
  | "edu:class:create"
  | "edu:class:update"
  | "edu:class:delete"
  | "edu:course:create"
  | "edu:course:publish"
  | "edu:course:read"
  | "edu:lesson:complete"
  | "edu:assignment:create"
  | "edu:assignment:grade"
  | "edu:assignment:submit"
  | "edu:exam:create"
  | "edu:exam:take"
  | "edu:exam:grade"
  | "edu:live:schedule"
  | "edu:live:host"
  | "edu:live:join"
  | "edu:message:send"
  | "edu:announcement:post"
  | "edu:report:view-all"
  | "edu:report:view-own";

export type Action = PlatformAction | EduAction;

// ── Role → action permission map ──────────────────────────────────────────────

type RolePermissions = Record<string, Action[]>;

const OWNER_ACTIONS: PlatformAction[] = [
  "tenant:read", "tenant:update",
  "member:invite", "member:remove", "member:update-role",
  "billing:read", "billing:update",
  "module:install", "module:uninstall", "module:configure",
  "audit:read", "feature-flags:read", "feature-flags:override",
  "branding:read", "branding:update",
];

const ADMIN_ACTIONS: PlatformAction[] = [
  "tenant:read",
  "member:invite", "member:remove",
  "billing:read",
  "module:configure",
  "audit:read", "feature-flags:read",
  "branding:read", "branding:update",
];

const MEMBER_ACTIONS: PlatformAction[] = [
  "tenant:read",
];

const INSTITUTION_ADMIN_EDU_ACTIONS: EduAction[] = [
  "edu:people:read", "edu:people:create", "edu:people:update", "edu:people:delete",
  "edu:class:create", "edu:class:update", "edu:class:delete",
  "edu:course:create", "edu:course:publish", "edu:course:read",
  "edu:assignment:create", "edu:assignment:grade",
  "edu:exam:create", "edu:exam:grade",
  "edu:live:schedule", "edu:live:host", "edu:live:join",
  "edu:message:send", "edu:announcement:post",
  "edu:report:view-all",
];

const TEACHER_EDU_ACTIONS: EduAction[] = [
  "edu:people:read",
  "edu:class:create", "edu:class:update",
  "edu:course:create", "edu:course:publish", "edu:course:read",
  "edu:assignment:create", "edu:assignment:grade",
  "edu:exam:create", "edu:exam:grade",
  "edu:live:schedule", "edu:live:host", "edu:live:join",
  "edu:message:send", "edu:announcement:post",
  "edu:report:view-all",
];

const STUDENT_EDU_ACTIONS: EduAction[] = [
  "edu:course:read",
  "edu:lesson:complete",
  "edu:assignment:submit",
  "edu:exam:take",
  "edu:live:join",
  "edu:message:send",
  "edu:report:view-own",
];

const GUARDIAN_EDU_ACTIONS: EduAction[] = [
  "edu:report:view-own",
];

const MANAGER_EDU_ACTIONS: EduAction[] = [
  "edu:people:read",
  "edu:course:read",
  "edu:report:view-all",
];

const PERMISSIONS: RolePermissions = {
  "platform:super-admin": [...OWNER_ACTIONS, "super-admin:impersonate", "super-admin:manage-tenants"],
  "platform:owner": OWNER_ACTIONS,
  "platform:admin": ADMIN_ACTIONS,
  "platform:member": MEMBER_ACTIONS,
  "edu:institution_admin": INSTITUTION_ADMIN_EDU_ACTIONS,
  "edu:teacher": TEACHER_EDU_ACTIONS,
  "edu:student": STUDENT_EDU_ACTIONS,
  "edu:guardian": GUARDIAN_EDU_ACTIONS,
  "edu:manager": MANAGER_EDU_ACTIONS,
};

// ── Permission check ──────────────────────────────────────────────────────────

export function can(user: TenantUser, action: Action): boolean {
  // Check platform role
  const platformRoleKey = `platform:${user.tenantRole}`;
  if (PERMISSIONS[platformRoleKey]?.includes(action)) return true;

  // Check edu roles
  if ("eduRoles" in user && Array.isArray(user.eduRoles)) {
    for (const eduRole of user.eduRoles as EduRole[]) {
      const eduRoleKey = `edu:${eduRole}`;
      if (PERMISSIONS[eduRoleKey]?.includes(action)) return true;
    }
  }

  return false;
}

export function requirePermission(user: TenantUser, action: Action): void {
  if (!can(user, action)) {
    throw new Error(`Forbidden: missing permission '${action}'`);
  }
}

export function getPermissions(roleKey: string): Action[] {
  return (PERMISSIONS[roleKey] as Action[] | undefined) ?? [];
}

