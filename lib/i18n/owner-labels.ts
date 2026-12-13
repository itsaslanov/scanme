import type { Allergen, DietTag, SpiceLevel } from "@/lib/domain/types";

/** Owner panel labels (Korean UI), exact from owner-panel.md → B. */

export const DIET_LABEL_KO: Record<DietTag, string> = {
  pork: "돼지고기",
  beef: "소고기",
  chicken: "닭고기",
  seafood: "해산물",
  vegetarian: "채식",
};

export const ALLERGEN_LABEL_KO: Record<Allergen, string> = {
  soy: "대두",
  sesame: "참깨",
  fish: "생선",
  peanut: "땅콩",
  crustacean: "갑각류",
  milk: "우유",
  egg: "달걀",
  wheat: "밀",
};

export const SPICE_LABEL_KO: Record<SpiceLevel, string> = {
  0: "없음",
  1: "순한맛",
  2: "보통",
  3: "매운맛",
};

/** "방금 저장됨" / "2분 전 저장됨" / "3시간 전 저장됨" / "2일 전 저장됨" */
export function savedAgoKo(iso: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return "방금 저장됨";
  if (minutes < 60) return `${minutes}분 전 저장됨`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전 저장됨`;
  return `${Math.floor(hours / 24)}일 전 저장됨`;
}

/** "3개월 전 변경" for password age. */
export function changedAgoKo(iso: string, now: Date): string {
  const days = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000));
  if (days < 1) return "오늘 변경";
  if (days < 30) return `${days}일 전 변경`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}개월 전 변경`;
  return `${Math.floor(months / 12)}년 전 변경`;
}

/** Guest language names in Korean, for owner stats ("가장 많이 본 언어: 영어"). */
export const LANGUAGE_NAME_KO: Record<string, string> = {
  en: "영어",
  ko: "한국어",
  uz: "우즈베크어",
  ru: "러시아어",
  zh: "중국어",
  ja: "일본어",
  vi: "베트남어",
  mn: "몽골어",
  th: "태국어",
  es: "스페인어",
  fr: "프랑스어",
  de: "독일어",
};
