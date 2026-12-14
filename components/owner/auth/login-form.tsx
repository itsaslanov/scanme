"use client";

import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { signIn } from "@/lib/data/auth-actions";
import { useAuthForm } from "./use-auth-form";
import { useOwnerI18n } from "@/components/owner/i18n";
import { AuthFooter, AuthTitle, FormError } from "./auth-bits";
import { paths } from "@/lib/paths";

/** A · Login (owner-panel.md → A). Email and password only: no Google or other social sign-in. */
export function LoginForm() {
  const [state, onSubmit, pending] = useAuthForm(signIn);
  const { t } = useOwnerI18n();
  return (
    <>
      <AuthTitle title={t("login.title")} subtitle={t("login.subtitle")} />
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label={t("common.email")} htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            autoFocus
            icon={Mail}
            placeholder="owner@restaurant.com"
            invalid={state.field === "email"}
          />
        </Field>
        <Field label={t("common.password")} htmlFor="password">
          <PasswordInput
            id="password"
            name="password"
            placeholder={t("common.password")}
            showLabel={t("common.showPassword")}
            hideLabel={t("common.hidePassword")}
            invalid={state.field === "password"}
          />
        </Field>
        <div className="flex items-center justify-between mt-4!">
          <Checkbox name="remember" label={t("login.remember")} defaultChecked />
          <Link href={paths.owner.forgotPassword} className="text-[13px] font-semibold text-terracotta hover:underline">
            {t("login.forgot")}
          </Link>
        </div>
        <FormError>{state.error}</FormError>
        <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
          {t("login.submit")}
        </Button>
      </form>
      <AuthFooter text={t("login.newHere")} link={t("login.signupLink")} href={paths.owner.signup} />
    </>
  );
}
