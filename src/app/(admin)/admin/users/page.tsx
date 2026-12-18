import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { STAFF_ROLES } from "@/lib/permissions";
import { UsersManager } from "@/components/admin/users-manager";

export const metadata = { title: "Users & Roles" };

export default async function AdminUsersPage() {
  const me = await requirePermission("users.manage");

  const users = await prisma.user.findMany({
    where: { role: { in: [...STAFF_ROLES] } },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      permissions: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  const serialized = users.map((u) => ({
    ...u,
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    createdAt: u.createdAt.toISOString(),
  }));

  return <UsersManager meId={me.id} initialUsers={serialized} />;
}
