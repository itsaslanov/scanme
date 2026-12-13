import Link from "next/link";
import { Placeholder } from "@/components/dev/placeholder";

/** A · Login. */
export default function OwnerLoginPage() {
  return (
    <Placeholder screen="A · 로그인" spec="owner-panel.md → A">
      <h2 className="text-2xl font-bold">다시 오신 걸 환영해요</h2>
      <p>로그인하고 매장 메뉴를 관리하세요.</p>
      <nav className="flex gap-4 underline">
        <Link href="/menu">로그인 (데모)</Link>
        <Link href="/forgot-password">비밀번호를 잊으셨나요?</Link>
        <Link href="/signup">회원가입</Link>
      </nav>
    </Placeholder>
  );
}
