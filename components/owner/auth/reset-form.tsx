"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { resetPassword } from "@/lib/data/auth-actions";
import { useAuthForm } from "./use-auth-form";
import { AuthTitle, FormError } from "./auth-bits";
import { paths } from "@/lib/paths";

/** A4 · New password (after A3's reset link). Not in Figma: built from A3's parts. */
export function ResetForm({ token }: { token: string }) {
  const [state, onSubmit, pending] = useAuthForm(resetPassword);

  if (state.sent) {
    return (
      <>
        <AuthTitle title="비밀번호를 바꿨어요" subtitle="새 비밀번호로 로그인해 주세요. 다른 기기에서는 로그아웃됐어요." />
        <p role="status" className="mb-5 flex items-center gap-2 rounded-input bg-success-soft px-3.5 py-3 text-[13px] font-medium text-success">
          <CircleCheck size={16} strokeWidth={2} className="shrink-0" aria-hidden />
          변경이 완료됐어요.
        </p>
        <Button href={paths.owner.login} size="lg" fullWidth iconRight={ArrowRight}>
          로그인하기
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
        로그인으로 돌아가기
      </Link>
      <AuthTitle title="새 비밀번호" subtitle="앞으로 로그인할 때 쓸 비밀번호를 정해 주세요." />
      {!token ? (
        <>
          <FormError>링크가 올바르지 않아요. 재설정 링크를 다시 요청해 주세요.</FormError>
          <Button href={paths.owner.forgotPassword} variant="secondary" size="lg" fullWidth className="mt-5">
            재설정 링크 다시 받기
          </Button>
        </>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <input type="hidden" name="token" value={token} />
          <Field label="새 비밀번호" htmlFor="password" hint="8자 이상, 숫자 포함">
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              autoFocus
              placeholder="새 비밀번호"
              showLabel="비밀번호 보기"
              hideLabel="비밀번호 숨기기"
              invalid={state.field === "password"}
            />
          </Field>
          <Field label="새 비밀번호 확인" htmlFor="confirm">
            <PasswordInput
              id="confirm"
              name="confirm"
              autoComplete="new-password"
              placeholder="한 번 더 입력"
              showLabel="비밀번호 보기"
              hideLabel="비밀번호 숨기기"
              invalid={state.field === "confirm"}
            />
          </Field>
          <FormError>{state.error}</FormError>
          <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
            비밀번호 바꾸기
          </Button>
        </form>
      )}
    </>
  );
}
