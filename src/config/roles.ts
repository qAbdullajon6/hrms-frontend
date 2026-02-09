/**
 * Role-based permissions (must match backend config/roles.js).
 * Roles: admin, hr, manager, designer, developer, employee
 */

export type AppRole =
  | "admin"
  | "hr"
  | "manager"
  | "designer"
  | "developer"
  | "employee";

const ROLES = {
  ADMIN: "admin",
  HR: "hr",
  MANAGER: "manager",
  DESIGNER: "designer",
  DEVELOPER: "developer",
  EMPLOYEE: "employee",
} as const;

function hasRole(userRole: string | undefined | null, allowedRoles: readonly string[]): boolean {
  if (!userRole) return false;
  return allowedRoles.includes(String(userRole).toLowerCase());
}

/** Can create / edit / delete employees */
export function canManageEmployees(role: string | undefined | null): boolean {
  return hasRole(role, [ROLES.ADMIN, ROLES.HR]);
}

/** Can create / edit / delete candidates */
export function canManageCandidates(role: string | undefined | null): boolean {
  return hasRole(role, [ROLES.ADMIN, ROLES.HR]);
}

/** Can create / edit holidays */
export function canManageHolidays(role: string | undefined | null): boolean {
  return hasRole(role, [ROLES.ADMIN, ROLES.HR]);
}

/** Can create / edit jobs */
export function canManageJobs(role: string | undefined | null): boolean {
  return hasRole(role, [ROLES.ADMIN, ROLES.HR]);
}

/** Can manage payroll */
export function canManagePayroll(role: string | undefined | null): boolean {
  return hasRole(role, [ROLES.ADMIN, ROLES.HR]);
}

/** Can approve / manage leaves */
export function canManageLeaves(role: string | undefined | null): boolean {
  return hasRole(role, [ROLES.ADMIN, ROLES.HR, ROLES.MANAGER]);
}

/** Can access settings */
export function canManageSettings(role: string | undefined | null): boolean {
  return hasRole(role, [ROLES.ADMIN]);
}

/** Human-readable role label (Admin, HR, Manager, Designer, Developer, Employee) */
export function getRoleLabel(role: string | undefined | null): string {
  if (!role) return "Employee";
  const r = role.toLowerCase();
  if (r === "admin") return "Admin";
  if (r === "hr") return "HR";
  if (r === "manager") return "Manager";
  if (r === "designer") return "Designer";
  if (r === "developer") return "Developer";
  if (r === "employee") return "Employee";
  return role;
}

export { ROLES };
