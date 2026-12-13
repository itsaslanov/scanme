import { Placeholder } from "@/components/dev/placeholder";

/** A3 · Forgot password. */
export default function OwnerForgotPasswordPage() {
  return (
    <Placeholder screen="A3 · 비밀번호 재설정" spec="owner-panel.md → A3">
      <p>가입한 이메일을 입력하면 재설정 링크를 보내드려요.</p>
      <a href="/login" className="underline">
        로그인으로 돌아가기
      </a>
    </Placeholder>
  );
}
