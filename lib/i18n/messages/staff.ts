import type { LanguageCode } from "@/lib/domain/types";

/**
 * Staff view card (06): shown in the restaurant's MENU language, not the
 * guest's. Copy is exact from docs/design/mobile.md → 06 Staff view.
 */
const ko = {
  title: "주문서",
  guestLanguage: "손님 언어: {language}",
  request: "요청 사항",
  original: "원문: “{note}”",
  total: "합계 · {count}개",
  payAtCounter: "결제는 카운터에서 진행됩니다",
};

export type StaffMessages = typeof ko;

const en: StaffMessages = {
  title: "Order",
  guestLanguage: "Guest language: {language}",
  request: "Request",
  original: "Original: “{note}”",
  total: "Total · {count}",
  payAtCounter: "Payment at the counter",
};

const STAFF: Record<LanguageCode, StaffMessages> = { ko, en };

export function getStaffMessages(menuLanguage: LanguageCode): StaffMessages {
  return STAFF[menuLanguage] ?? en;
}
