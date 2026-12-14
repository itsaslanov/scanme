"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { resetPassword } from "@/lib/data/auth-actions";
import { useAuthForm } from "./use-auth-form";
import { useOwnerI18n } from "@/components/owner/i18n";
import { AuthTitle, FormError } from "./auth-bits";
import { paths } from "@/lib/paths";

/** A4 · New password (after A3's reset link). Not in Figma: built from A3's parts. */
export function ResetForm({ token }: { token: string }) {
  const [state, onSubmit, pending] = useAuthForm(resetPassword);
  const { t } = useOwnerI18n();

  if (state.sent) {
    return (
      <>
        <AuthTitle title={t("reset.doneTitle")} subtitle={t("reset.doneSubtitle")} />
        <p role="status" className="mb-5 flex items-center gap-2 rounded-input bg-success-soft px-3.5 py-3 text-[13px] font-medium text-success">
          <CircleCheck size={16} strokeWidth={2} className="shrink-0" aria-hidden />
          {t("reset.doneStatus")}
        </p>
        <Button href={paths.owner.login} size="lg" fullWidth iconRight={ArrowRight}>
          {t("reset.loginButton")}
        </Button>
      </>
    );
  }

  return (
    <>
      <Link
        href={paths.owner.login}
        className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-ink"
      >
        <ChevronLeft size={14} strokeWidth={2.25} aria-hidden />
        {t("common.backToLogin")}
      </Link>
      <AuthTitle title={t("reset.title")} subtitle={t("reset.subtitle")} />
      {!token ? (
        <>
          <FormError>{t("reset.badLink")}</FormError>
          <Button href={paths.owner.forgotPassword} variant="secondary" size="lg" fullWidth className="mt-5">
            {t("reset.requestAgain")}
          </Button>
        </>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <input type="hidden" name="token" value={token} />
          <Field label={t("reset.newPassword")} htmlFor="password" hint={t("reset.newPasswordHint")}>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              autoFocus
              placeholder={t("reset.newPassword")}
              showLabel={t("common.showPassword")}
              hideLabel={t("common.hidePassword")}
              invalid={state.field === "password"}
            />
          </Field>
          <Field label={t("reset.confirm")} htmlFor="confirm">
            <PasswordInput
              id="confirm"
              name="confirm"
              autoComplete="new-password"
              placeholder={t("reset.confirmPlaceholder")}
              showLabel={t("common.showPassword")}
              hideLabel={t("common.hidePassword")}
              invalid={state.field === "confirm"}
            />
          </Field>
          <FormError>{state.error}</FormError>
          <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
            {t("reset.submit")}
          </Button>
        </form>
      )}
    </>
  );
}
