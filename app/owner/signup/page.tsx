import { Placeholder } from "@/components/dev/placeholder";

/** A2 · Sign up. */
export default function OwnerSignupPage() {
  return (
    <Placeholder screen="A2 · 매장 등록하기" spec="owner-panel.md → A2">
      <p>무료로 시작하세요. 몇 분이면 메뉴를 만들 수 있어요.</p>
      <a href="/login" className="underline">
        로그인
      </a>
    </Placeholder>
  );
}
