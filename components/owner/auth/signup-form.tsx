"use client";

import { ArrowRight, Globe, House, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Select } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { signUp } from "@/lib/data/auth-actions";
import { useAuthForm } from "./use-auth-form";
import { LANGUAGES } from "@/lib/i18n/languages";
import { AuthFooter, AuthTitle, FormError } from "./auth-bits";
import { paths } from "@/lib/paths";

/** A2 · Sign up (owner-panel.md → A2). */
export function SignupForm() {
  const [state, onSubmit, pending] = useAuthForm(signUp);
  const bad = (f: string) => state.field === f;
  return (
    <>
      <AuthTitle title="매장 등록하기" subtitle="무료로 시작하세요. 몇 분이면 메뉴를 만들 수 있어요." />
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field label="매장 이름" htmlFor="restaurantName">
          <Input id="restaurantName" name="restaurantName" icon={House} autoFocus placeholder="한옥 키친" invalid={bad("restaurantName")} />
        </Field>
        <Field label="이메일" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" icon={Mail} placeholder="owner@restaurant.com" invalid={bad("email")} />
        </Field>
        <Field label="비밀번호" htmlFor="password" hint="8자 이상, 숫자를 포함해 주세요">
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="비밀번호"
            showLabel="비밀번호 보기"
            hideLabel="비밀번호 숨기기"
            invalid={bad("password")}
          />
        </Field>
        <Field
          label="메뉴 언어"
          htmlFor="menuLanguage"
          hint="메뉴를 작성할 언어예요. 손님은 자신의 언어로 자동 번역된 메뉴를 봅니다."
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
          label={<span className="font-semibold">이용약관 및 개인정보 처리방침에 동의합니다</span>}
        />
        <FormError>{state.error}</FormError>
        <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
          무료로 시작하기
        </Button>
      </form>
      <AuthFooter text="이미 계정이 있으신가요?" link="로그인" href={paths.owner.login} />
    </>
  );
}
