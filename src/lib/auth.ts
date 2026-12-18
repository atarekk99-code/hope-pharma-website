import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hash, compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { COOKIE_NAME, verifySession, type SessionPayload } from "@/lib/session";
import { hasPermission, homePathFor } from "@/lib/permissions";

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 10);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return compare(password, passwordHash);
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  return verifySession(token);
}

export async function getCurrentUser() {
  const payload = await getSessionPayload();
  if (!payload) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { company: true },
  });
  if (!user || !user.isActive) return null;
  return user;
}

/** Any signed-in, active user. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/portal/login");
  return user;
}

/** Internal team (Super Admin / Manager / Staff). Clients are sent to their portal. */
export async function requireStaff() {
  const user = await requireUser();
  if (user.role === "CLIENT") redirect("/portal");
  return user;
}

/** Internal team member with a specific permission (Super Admin always passes). */
export async function requirePermission(key: string) {
  const user = await requireStaff();
  if (!hasPermission(user, key)) redirect("/admin");
  return user;
}

export { homePathFor };
