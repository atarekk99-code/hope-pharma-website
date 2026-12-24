export const ROLES = ["SUPER_ADMIN", "MANAGER", "STAFF", "CLIENT"] as const;
export type Role = (typeof ROLES)[number];

export const STAFF_ROLES: Role[] = ["SUPER_ADMIN", "MANAGER", "STAFF"];

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  MANAGER: "Manager",
  STAFF: "Staff",
  CLIENT: "Client",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  SUPER_ADMIN: "Full control of everything. Cannot be restricted.",
  MANAGER: "Internal team member with the permissions you grant.",
  STAFF: "Internal team member with the permissions you grant.",
  CLIENT: "Customer account — sees only their own company data.",
};

/** Every module permission that can be granted to Managers/Staff. */
export const PERMISSIONS = [
  { key: "clients.view", label: "View clients & companies", group: "Clients" },
  { key: "clients.manage", label: "Manage clients & companies", group: "Clients" },
  { key: "registrations.view", label: "View registrations", group: "Registrations" },
  { key: "registrations.manage", label: "Update registrations", group: "Registrations" },
  { key: "documents.view", label: "View documents", group: "Documents" },
  { key: "documents.manage", label: "Request & manage documents", group: "Documents" },
  { key: "tickets.view", label: "View tickets", group: "Tickets" },
  { key: "tickets.manage", label: "Manage & resolve tickets", group: "Tickets" },
  { key: "reports.view", label: "View reports", group: "Reports" },
  { key: "outbox.view", label: "View email outbox", group: "Administration" },
  { key: "users.manage", label: "Manage users & permissions", group: "Administration" },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const ALL_PERMISSIONS: string[] = PERMISSIONS.map((p) => p.key);

export function parsePermissions(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const value = JSON.parse(json);
    return Array.isArray(value)
      ? value.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

export function isStaff(role: string): boolean {
  return STAFF_ROLES.includes(role as Role);
}

/** Super Admin implicitly has every permission; everyone else is explicit. */
export function effectivePermissions(user: {
  role: string;
  permissions: string;
}): string[] {
  if (user.role === "SUPER_ADMIN") return [...ALL_PERMISSIONS];
  return parsePermissions(user.permissions);
}

export function hasPermission(
  user: { role: string; permissions: string } | null | undefined,
  key: string
): boolean {
  if (!user) return false;
  return effectivePermissions(user).includes(key);
}

export function homePathFor(role: string): string {
  return isStaff(role) ? "/admin" : "/portal";
}
