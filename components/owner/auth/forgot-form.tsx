"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, Info, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { requestPasswordReset } from "@/lib/data/auth-actions";
import { useAuthForm } from "./use-auth-form";
import { useOwnerI18n } from "@/components/owner/i18n";
import { AuthTitle, FormError } from "./auth-bits";
import { paths } from "@/lib/paths";

/** A3 · Forgot password (owner-panel.md → A3). */
export function ForgotForm() {
  const [state, onSubmit, pending] = useAuthForm(requestPasswordReset);
  const { t } = useOwnerI18n();
  return (
    <>
      <Link
        href={paths.owner.login}
        className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-ink"
      >
        <ChevronLeft size={14} strokeWidth={2.25} aria-hidden />
        {t("common.backToLogin")}
      </Link>
      <AuthTitle title={t("forgot.title")} subtitle={t("forgot.subtitle")} />
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label={t("common.email")} htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" autoFocus icon={Mail} placeholder="owner@restaurant.com" invalid={state.field === "email"} />
        </Field>
        <FormError>{state.error}</FormError>
        <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
          {t("forgot.submit")}
        </Button>
      </form>
      {state.sent && (
        <p role="status" className="mt-4 flex gap-2 rounded-input bg-success-soft px-3.5 py-3 text-[13px] font-medium text-success">
          <Info size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
          {t("forgot.sent")}
        </p>
      )}
    </>
  );
}
