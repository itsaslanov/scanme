/**
 * Short area shown to guests, from a Korean road address:
 * "부산 부산진구 황령대로 100, 2층" → "부산 황령" (city + road name without 로/길).
 * Shared by the server action and the live hint under the address field.
 */
export function deriveAreaLabel(address: string): string {
  const parts = address.replace(/,.*$/, "").split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const city = parts[0];
  const road = parts.slice(1).find((p) => /(로|길)(\d+번?길)?$/.test(p));
  const base = road?.replace(/(\d+번?길)$/, "");
  const stripped = base?.replace(/(대로|로|길)$/, "");
  // Keep short names whole: "종로" stays "종로", not "종".
  const area = stripped && stripped.length >= 2 ? stripped : base;
  return area ? `${city} ${area}` : city;
}
