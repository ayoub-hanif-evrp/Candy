import type { AdminRole } from "@prisma/client";
import { auth } from "@/auth";

export type AdminPermission =
  | "dashboard.read"
  | "orders.manage"
  | "catalog.write"
  | "catalog.publish"
  | "media.upload"
  | "media.delete"
  | "stock.manage"
  | "cod.reconcile"
  | "settings.sensitive"
  | "users.manage";

const MATRIX: Record<AdminPermission, AdminRole[]> = {
  "dashboard.read": ["owner", "operator"],
  "orders.manage": ["owner", "operator"],
  "catalog.write": ["owner", "operator"],
  "catalog.publish": ["owner", "operator"],
  "media.upload": ["owner", "operator"],
  "media.delete": ["owner"],
  "stock.manage": ["owner", "operator"],
  "cod.reconcile": ["owner"],
  "settings.sensitive": ["owner"],
  "users.manage": ["owner"],
};

export function roleCan(role: AdminRole | undefined, permission: AdminPermission) {
  return Boolean(role && MATRIX[permission].includes(role));
}

export async function requirePermission(permission: AdminPermission) {
  const session = await auth();
  if (!session?.user?.id || !roleCan(session.user.role, permission)) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
