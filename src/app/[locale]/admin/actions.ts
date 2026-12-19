"use server";

import { revalidatePath } from "next/cache";
import { auth, signIn, signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { transitionOrder } from "@/lib/commerce/order-transitions";
import { adjustStock } from "@/lib/commerce/inventory";
import type { OrderStatus, StockReason } from "@prisma/client";
import { AuthError } from "next-auth";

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
  const session = await auth();
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");

  const orderId = String(formData.get("orderId") ?? "");
  const toStatus = String(formData.get("toStatus") ?? "") as OrderStatus;
  const reason = String(formData.get("reason") ?? "") || undefined;
  const locale = String(formData.get("locale") ?? "fr");

  await transitionOrder({
    orderId,
    toStatus,
    actorId: session.user.id,
    reason,
  });
  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/admin/orders`);
  revalidatePath(`/${locale}/admin/orders/${orderId}`);
}

export async function updateCodAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");

  const orderId = String(formData.get("orderId") ?? "");
  const codStatus = String(formData.get("codStatus") ?? "NOT_COLLECTED") as
    | "NOT_COLLECTED"
    | "REPORTED_COLLECTED"
    | "REMITTED"
    | "DISCREPANCY";
  const collected = formData.get("collectedMinor");
  const locale = String(formData.get("locale") ?? "fr");

  await prisma.order.update({
    where: { id: orderId },
    data: {
      codStatus,
      codCollectedMinor:
        collected === "" || collected == null
          ? null
          : Number(collected),
      codNote: String(formData.get("codNote") ?? "") || null,
    },
  });
  revalidatePath(`/${locale}/admin/orders/${orderId}`);
}

export async function stockAdjustAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");

  const stockUnitId = String(formData.get("stockUnitId") ?? "");
  const delta = Number(formData.get("delta") ?? 0);
  const reason = String(formData.get("reason") ?? "inbound") as StockReason;
  const note = String(formData.get("note") ?? "") || undefined;
  const locale = String(formData.get("locale") ?? "fr");

  if (!Number.isFinite(delta) || delta === 0) throw new Error("INVALID_DELTA");

  await adjustStock({
    stockUnitId,
    deltaOnHand: delta,
    reason:
      reason === "correction" || reason === "inbound" || reason === "loss"
        ? reason
        : "inbound",
    actorId: session.user.id,
    note,
  });
  revalidatePath(`/${locale}/admin/stock`);
}

export async function updateCatalogueAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");
  if (session.user.role !== "owner" && session.user.role !== "operator") {
    throw new Error("UNAUTHORIZED");
  }

  const id = String(formData.get("id") ?? "");
  const priceRaw = String(formData.get("priceMinor") ?? "").trim();
  const orderable = formData.get("orderable") === "on";
  const published = formData.get("published") === "on";
  const locale = String(formData.get("locale") ?? "fr");

  await prisma.catalogueCommercial.update({
    where: { id },
    data: {
      priceMinor: priceRaw === "" ? null : Number(priceRaw),
      orderable,
      published,
    },
  });
  revalidatePath(`/${locale}/admin/catalogue`);
  revalidatePath("/fr", "layout");
  revalidatePath("/ar", "layout");
}

export async function updateZoneAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("UNAUTHORIZED");

  const key = String(formData.get("key") ?? "");
  const feeMinor = Number(formData.get("feeMinor") ?? 0);
  const enabled = formData.get("enabled") === "on";
  const locale = String(formData.get("locale") ?? "fr");

  await prisma.deliveryZone.update({
    where: { key },
    data: { feeMinor, enabled },
  });
  revalidatePath(`/${locale}/admin/settings`);
}

export async function updateSettingsAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "owner") {
    throw new Error("UNAUTHORIZED");
  }
  const locale = String(formData.get("locale") ?? "fr");
  const approvePrivacy = formData.get("approvePrivacy") === "on";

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
      privacyNoticeApprovedAt: approvePrivacy ? new Date() : null,
    },
  });
  revalidatePath(`/${locale}/admin/settings`);
}
