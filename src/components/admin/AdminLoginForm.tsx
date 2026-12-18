"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { adminLoginAction } from "@/app/[locale]/admin/actions";
import { Button } from "@/components/ui/Button";

export function AdminLoginForm({ locale }: { locale: string }) {
  const t = useTranslations("admin");
  const [state, action, pending] = useActionState(adminLoginAction, {});

  return (
    <form action={action} className="space-y-4 rounded-[var(--radius-md)] bg-surface p-5 hairline">
      <input type="hidden" name="locale" value={locale} />
      <label className="block space-y-1 text-sm">
        <span>{t("email")}</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          className="w-full rounded-[var(--radius-sm)] border border-border bg-canvas px-3 py-2.5"
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span>{t("password")}</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-[var(--radius-sm)] border border-border bg-canvas px-3 py-2.5"
        />
      </label>
      {state?.error ? (
        <p className="text-sm text-error">{t("loginError")}</p>
      ) : null}
      <Button type="submit" variant="primary" loading={pending} className="w-full">
        {t("signIn")}
      </Button>
    </form>
  );
}
