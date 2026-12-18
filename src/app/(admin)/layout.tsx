import { requireStaff } from "@/lib/auth";
import { effectivePermissions } from "@/lib/permissions";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata = { title: "Admin" };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireStaff();

  return (
    <AdminShell
      name={user.name}
      role={user.role}
      permissions={effectivePermissions(user)}
    >
      {children}
    </AdminShell>
  );
}
