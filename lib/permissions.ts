import { redirect } from "next/navigation";
import { auth } from "./auth";
import { db, hasDatabase } from "./prisma";
export async function currentAdmin() {
  if (!hasDatabase || !process.env.AUTH_SECRET) return null;
  const session = await auth();
  if (!session?.adminId) return null;
  const user = await db.user.findUnique({
    where: { id: session.adminId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      sessionVersion: true,
    },
  });
  return user?.active && user.sessionVersion === session.sessionVersion
    ? user
    : null;
}
export async function requireAdmin(superOnly = false) {
  const user = await currentAdmin();
  if (!user) redirect("/admin/login");
  if (superOnly && user.role !== "SUPER") redirect("/admin/dashboard");
  return user;
}
