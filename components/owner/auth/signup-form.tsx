"use client";

import { ArrowRight, Globe, House, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Select } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { signUp } from "@/lib/data/auth-actions";
import { useAuthForm } from "./use-auth-form";
import { useOwnerI18n } from "@/components/owner/i18n";
import { LANGUAGES } from "@/lib/i18n/languages";
import { AuthFooter, AuthTitle, FormError } from "./auth-bits";
import { paths } from "@/lib/paths";

/** A2 · Sign up (owner-panel.md → A2). */
export function SignupForm() {
  const [state, onSubmit, pending] = useAuthForm(signUp);
  const { t } = useOwnerI18n();
  const bad = (f: string) => state.field === f;
  return (
    <>
      <AuthTitle title={t("signup.title")} subtitle={t("signup.subtitle")} />
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field label={t("signup.restaurantName")} htmlFor="restaurantName">
          <Input id="restaurantName" name="restaurantName" icon={House} autoFocus placeholder={t("signup.restaurantPlaceholder")} invalid={bad("restaurantName")} />
        </Field>
        <Field label={t("common.email")} htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" icon={Mail} placeholder="owner@restaurant.com" invalid={bad("email")} />
        </Field>
        <Field label={t("common.password")} htmlFor="password" hint={t("signup.passwordHint")}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder={t("common.password")}
            showLabel={t("common.showPassword")}
            hideLabel={t("common.hidePassword")}
            invalid={bad("password")}
          />
        </Field>
        <Field
          label={t("signup.menuLanguage")}
          htmlFor="menuLanguage"
          hint={t("signup.menuLanguageHint")}
        >
          <Select id="menuLanguage" name="menuLanguage" icon={Globe} defaultValue="ko" invalid={bad("menuLanguage")}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName}
              </option>
            ))}
          </Select>
        </Field>
        <Checkbox
          name="terms"
          defaultChecked
          label={<span className="font-semibold">{t("signup.terms")}</span>}
        />
        <FormError>{state.error}</FormError>
        <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
          {t("signup.submit")}
        </Button>
      </form>
      <AuthFooter text={t("signup.haveAccount")} link={t("signup.loginLink")} href={paths.owner.login} />
    </>
  );
}
