"use server";

import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { transitionOrder } from "@/lib/commerce/order-transitions";
import type { OrderStatus } from "@prisma/client";
import { AuthError } from "next-auth";
import { requirePermission } from "@/lib/admin/permissions";
import { parseDhToMinor } from "@/lib/money-parse";
import { writeAudit } from "@/lib/admin/audit";
import { createManualOrder } from "@/lib/commerce/manual-order";
import { redirect } from "next/navigation";

export async function adminLoginAction(
  _prev: { error?: string } | undefined,
  formData: FormData,
) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const locale = String(formData.get("locale") ?? "fr");
  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: `/${locale}/admin`,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "invalid" };
    }
    throw error;
  }
}

export async function adminLogoutAction(formData: FormData) {
  const locale = String(formData.get("locale") ?? "fr");
  await signOut({ redirectTo: `/${locale}/admin/login` });
}

export async function transitionOrderAction(formData: FormData) {
  const session = await requirePermission("orders.manage");
  const orderId = String(formData.get("orderId") ?? "");
  const toStatus = String(formData.get("toStatus") ?? "") as OrderStatus;
  const reason = String(formData.get("reason") ?? "") || undefined;
  const locale = String(formData.get("locale") ?? "fr");
  const restock = formData.get("restock") === "on";

  await transitionOrder({
    orderId,
    toStatus,
    actorId: session.user.id,
    reason,
    restock,
  });
  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/admin/orders`);
  revalidatePath(`/${locale}/admin/orders/${orderId}`);
}

export async function updateCodAction(formData: FormData) {
  const session = await requirePermission("cod.reconcile");
  const orderId = String(formData.get("orderId") ?? "");
  const locale = String(formData.get("locale") ?? "fr");
  const collected = String(formData.get("collectedDh") ?? "");
  const remitted = String(formData.get("remittedDh") ?? "");
  const fee = String(formData.get("feeDh") ?? "");

  await prisma.order.update({
    where: { id: orderId },
    data: {
      codStatus: String(formData.get("codStatus") ?? "NOT_COLLECTED") as
        | "NOT_COLLECTED"
        | "REPORTED_COLLECTED"
        | "REMITTED"
        | "DISCREPANCY",
      codCollectedMinor: collected.trim() ? parseDhToMinor(collected) : null,
      codRemittedMinor: remitted.trim() ? parseDhToMinor(remitted) : null,
      codFeeMinor: fee.trim() ? parseDhToMinor(fee) : null,
      codNote: String(formData.get("codNote") ?? "") || null,
      collectedAt: collected.trim() ? new Date() : undefined,
    },
  });
  await writeAudit({
    actorId: session.user.id,
    action: "cod.update",
    entityType: "Order",
    entityId: orderId,
    summary: "Encaissement mis à jour",
  });
  revalidatePath(`/${locale}/admin/orders/${orderId}`);
  revalidatePath(`/${locale}/admin/livraisons`);
}

export async function updateCourierAction(formData: FormData) {
  await requirePermission("orders.manage");
  const orderId = String(formData.get("orderId") ?? "");
  const locale = String(formData.get("locale") ?? "fr");
  await prisma.order.update({
    where: { id: orderId },
    data: { courierRef: String(formData.get("courierRef") ?? "") || null },
  });
  revalidatePath(`/${locale}/admin/orders/${orderId}`);
}

export async function stockAdjustAction() {
  throw new Error("STOCK_RETIRED");
}

export async function createManualOrderAction(formData: FormData) {
  const session = await requirePermission("orders.manage");
  const locale = String(formData.get("locale") ?? "fr");
  const lines = JSON.parse(String(formData.get("lines") ?? "[]")) as {
    id: string;
    kind: "product" | "pack";
    quantity: number;
    unitPriceDh: string;
  }[];
  try {
    const order = await createManualOrder({
      locale,
      actorId: session.user.id,
      idempotencyKey: String(formData.get("idempotencyKey") ?? ""),
      businessDate: String(formData.get("businessDate") ?? ""),
      customerName: String(formData.get("customerName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      city: String(formData.get("city") ?? ""),
      address: String(formData.get("address") ?? ""),
      note: String(formData.get("note") ?? ""),
      shippingDh: String(formData.get("shippingDh") ?? "0"),
      lines,
    });
    revalidatePath(`/${locale}/admin`);
    revalidatePath(`/${locale}/admin/orders`);
    redirect(`/${locale}/admin/orders/${order.id}`);
  } catch (error) {
    const digest =
      typeof error === "object" && error && "digest" in error
        ? String((error as { digest?: string }).digest)
        : "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    redirect(`/${locale}/admin/orders/nouvelle?error=1`);
  }
}

export async function recordDeliveryAction(formData: FormData) {
  const session = await requirePermission("orders.manage");
  const locale = String(formData.get("locale") ?? "fr");
  const orderId = String(formData.get("orderId") ?? "");
  const outcome = String(formData.get("outcome") ?? "PREPARING") as
    | "PREPARING"
    | "DISPATCHED"
    | "DELIVERED"
    | "DELIVERY_FAILED"
    | "RETURN_EXPECTED";
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.source !== "admin") throw new Error("ORDER_NOT_FOUND");

  const dateRaw = String(formData.get("deliveryDate") ?? "");
  const deliveredAt = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw)
    ? new Date(`${dateRaw}T12:00:00+01:00`)
    : new Date();

  await prisma.order.update({
    where: { id: orderId },
    data: {
      courierRef: String(formData.get("courierRef") ?? "") || order.courierRef,
      note: [order.note, String(formData.get("carrier") ?? "").trim()]
        .filter(Boolean)
        .join(" · ") || order.note,
    },
  });

  if (order.status !== outcome) {
    const path: Record<string, string[]> = {
      PREPARING: ["DISPATCHED", "DELIVERED"],
      CONFIRMED: ["PREPARING", "DISPATCHED"],
      READY_FOR_DISPATCH: ["DISPATCHED"],
      DISPATCHED: ["DELIVERED", "DELIVERY_FAILED"],
      DELIVERY_FAILED: ["RETURN_EXPECTED", "DELIVERED"],
      RETURN_EXPECTED: ["RETURN_RECEIVED"],
    };
    let current = order.status;
    const target = outcome;
    const guard = new Set<string>();
    while (current !== target && !guard.has(current)) {
      guard.add(current);
      const next =
        current === "PREPARING" && target === "DISPATCHED"
          ? "DISPATCHED"
          : current === "PREPARING" && target === "DELIVERED"
            ? "DISPATCHED"
            : current === "DISPATCHED" && target === "RETURN_EXPECTED"
              ? "DELIVERY_FAILED"
              : (path[current] ?? []).includes(target)
                ? target
                : (path[current] ?? [])[0];
      if (!next) break;
      await transitionOrder({
        orderId,
        toStatus: next as typeof outcome,
        actorId: session.user.id,
        deliveredAt,
      });
      current = next as typeof current;
    }
  }

  const collected = String(formData.get("collectedDh") ?? "");
  if (collected.trim()) {
    const collectedMinor = parseDhToMinor(collected);
    if (collectedMinor != null) {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          codCollectedMinor: collectedMinor,
          collectedAt: deliveredAt,
          codStatus: "REPORTED_COLLECTED",
        },
      });
    }
  }

  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/admin/livraisons`);
  redirect(`/${locale}/admin/livraisons`);
}

export async function updateZoneAction(formData: FormData) {
  const session = await requirePermission("orders.manage");
  const key = String(formData.get("key") ?? "");
  const feeDh = String(formData.get("feeDh") ?? "");
  const feeMinor = parseDhToMinor(feeDh);
  if (feeMinor == null) throw new Error("INVALID_FEE");
  const locale = String(formData.get("locale") ?? "fr");

  await prisma.deliveryZone.update({
    where: { key },
    data: {
      feeMinor,
      enabled: formData.get("enabled") === "on",
      labelFr: String(formData.get("labelFr") ?? ""),
      labelAr: String(formData.get("labelAr") ?? ""),
    },
  });
  await writeAudit({
    actorId: session.user.id,
    action: "zone.update",
    entityType: "DeliveryZone",
    entityId: key,
    summary: "Zone de livraison mise à jour",
  });
  revalidatePath(`/${locale}/admin/livraisons`);
  revalidatePath(`/${locale}/admin/settings`);
}

export async function updateSettingsAction(formData: FormData) {
  const session = await requirePermission("settings.sensitive");
  const locale = String(formData.get("locale") ?? "fr");
  const approvePrivacy = formData.get("approvePrivacy") === "on";
  const existing = await prisma.appSettings.findUnique({ where: { id: 1 } });

  await prisma.appSettings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      sellerContact: String(formData.get("sellerContact") ?? "") || null,
      returnPolicySummary:
        String(formData.get("returnPolicySummary") ?? "") || null,
      privacyNoticeApprovedAt: approvePrivacy ? new Date() : null,
    },
    update: {
      sellerContact: String(formData.get("sellerContact") ?? "") || null,
      returnPolicySummary:
        String(formData.get("returnPolicySummary") ?? "") || null,
      privacyNoticeApprovedAt: approvePrivacy
        ? existing?.privacyNoticeApprovedAt ?? new Date()
        : null,
    },
  });
  await writeAudit({
    actorId: session.user.id,
    action: "settings.update",
    entityType: "AppSettings",
    entityId: "1",
    summary: "Réglages mis à jour",
  });
  revalidatePath(`/${locale}/admin/settings`);
}

export async function updateUserRoleAction(formData: FormData) {
  const session = await requirePermission("users.manage");
  const locale = String(formData.get("locale") ?? "fr");
  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");
  if (role !== "owner" && role !== "operator") throw new Error("INVALID_ROLE");
  const target = await prisma.adminUser.findUnique({ where: { id: userId } });
  if (!target) throw new Error("NOT_FOUND");
  if (target.role === "owner" && role !== "owner") {
    const owners = await prisma.adminUser.count({ where: { role: "owner" } });
    if (owners <= 1) {
      revalidatePath(`/${locale}/admin/settings`);
      return;
    }
  }
  await prisma.adminUser.update({
    where: { id: userId },
    data: { role },
  });
  await writeAudit({
    actorId: session.user.id,
    action: "user.role",
    entityType: "AdminUser",
    entityId: userId,
    summary: "Rôle administrateur mis à jour",
  });
  revalidatePath(`/${locale}/admin/settings`);
}
