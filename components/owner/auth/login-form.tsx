"use client";

import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { signIn } from "@/lib/data/auth-actions";
import { useAuthForm } from "./use-auth-form";
import { AuthFooter, AuthTitle, FormError, GoogleButton, OrDivider } from "./auth-bits";
import { paths } from "@/lib/paths";

/** A · Login (owner-panel.md → A). */
export function LoginForm() {
  const [state, onSubmit, pending] = useAuthForm(signIn);
  return (
    <>
      <AuthTitle title="다시 오신 걸 환영해요" subtitle="로그인하고 매장 메뉴를 관리하세요." />
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label="이메일" htmlFor="email">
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
        <Field label="비밀번호" htmlFor="password">
          <PasswordInput
            id="password"
            name="password"
            placeholder="비밀번호"
            showLabel="비밀번호 보기"
            hideLabel="비밀번호 숨기기"
            invalid={state.field === "password"}
          />
        </Field>
        <div className="flex items-center justify-between mt-4!">
          <Checkbox name="remember" label="로그인 상태 유지" defaultChecked />
          <Link href={paths.owner.forgotPassword} className="text-[13px] font-semibold text-terracotta hover:underline">
            비밀번호를 잊으셨나요?
          </Link>
        </div>
        <FormError>{state.error}</FormError>
        <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
          로그인
        </Button>
      </form>
      <OrDivider />
      <GoogleButton />
      <AuthFooter text="처음이신가요?" link="회원가입" href={paths.owner.signup} />
    </>
  );
}
