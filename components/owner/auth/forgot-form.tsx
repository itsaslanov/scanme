"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, Info, Mail } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { requestPasswordReset, type FormState } from "@/lib/data/auth-actions";
import { AuthTitle, FormError } from "./auth-bits";
import { paths } from "@/lib/paths";

/** A3 · Forgot password (owner-panel.md → A3). */
export function ForgotForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, {});
  return (
    <>
      <Link
        href={paths.owner.login}
        className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-ink"
      >
        <ChevronLeft size={14} strokeWidth={2.25} aria-hidden />
        로그인으로 돌아가기
      </Link>
      <AuthTitle title="비밀번호 재설정" subtitle="가입한 이메일을 입력하면 재설정 링크를 보내드려요." />
      <form action={action} noValidate className="space-y-5">
        <Field label="이메일" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" autoFocus icon={Mail} placeholder="owner@restaurant.com" invalid={state.field === "email"} />
        </Field>
        <FormError>{state.error}</FormError>
        <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
          재설정 링크 보내기
        </Button>
      </form>
      {state.sent && (
        <p role="status" className="mt-4 flex gap-2 rounded-input bg-success-soft px-3.5 py-3 text-[13px] font-medium text-success">
          <Info size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
          메일을 보냈어요. 받은편지함(또는 스팸함)을 확인해 주세요. 링크는 30분 동안 유효해요.
        </p>
      )}
    </>
  );
}
