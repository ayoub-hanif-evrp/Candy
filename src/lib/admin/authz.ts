import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireAdmin(locale = "fr") {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/${locale}/admin/login`);
  }
  return session;
}

export async function requireOwner(locale = "fr") {
  const session = await requireAdmin(locale);
  if (session.user.role !== "owner") {
    redirect(`/${locale}/admin`);
  }
  return session;
}
