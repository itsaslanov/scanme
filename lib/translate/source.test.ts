import { describe, expect, it } from "vitest";
import { detectSourceLanguage, pendingLanguages } from "./source";

describe("detectSourceLanguage", () => {
  it("reads the script of the text", () => {
    expect(detectSourceLanguage("김치찌개", "ko")).toBe("ko");
    expect(detectSourceLanguage("Борщ с говядиной", "ko")).toBe("ru");
    expect(detectSourceLanguage("宫保鸡丁", "ko")).toBe("zh");
    expect(detectSourceLanguage("Beef stew", "ko")).toBe("en");
  });

  it("lets a non-Latin script win over Latin words, and the most frequent non-Latin script decide", () => {
    expect(detectSourceLanguage("치즈 Burger 세트", "ko")).toBe("ko");
    expect(detectSourceLanguage("Борщ (borscht) 세트", "ko")).toBe("ru");
    expect(detectSourceLanguage("김치 찌개 宫保", "en")).toBe("ko");
  });

  it("falls back to the menu language when there are no letters", () => {
    expect(detectSourceLanguage("360", "ko")).toBe("ko");
    expect(detectSourceLanguage("", "uz")).toBe("uz");
    expect(detectSourceLanguage("360", "fr")).toBe("en");
  });

  it("keeps Latin text on an Uzbek menu as Uzbek, otherwise English", () => {
    expect(detectSourceLanguage("Palov", "uz")).toBe("uz");
    expect(detectSourceLanguage("Palov", "ko")).toBe("en");
  });
});

describe("pendingLanguages (which languages an item still needs)", () => {
  it("generates ko for items not written in Korean, even on a Korean menu", () => {
    const menu = "ko";
    for (const name of ["Beef stew", "Борщ", "宫保鸡丁"]) {
      const source = detectSourceLanguage(name, menu);
      expect(pendingLanguages(source, [], "h")).toContain("ko");
      expect(pendingLanguages(source, [], "h")).not.toContain(source);
    }
  });

  it("does not translate a Korean item into Korean, and covers the other four", () => {
    expect(pendingLanguages("ko", [], "h")).toEqual(["en", "uz", "ru", "zh"]);
  });

  it("generates four languages for any source", () => {
    for (const source of ["en", "ko", "uz", "ru", "zh"] as const) expect(pendingLanguages(source, [], "h")).toHaveLength(4);
  });

  it("skips languages whose translation matches the current text and redoes stale ones", () => {
    const existing = [
      { language: "ko", sourceHash: "h" },
      { language: "ru", sourceHash: "old" },
      { language: "zh", sourceHash: "" },
    ];
    expect(pendingLanguages("en", existing, "h")).toEqual(["uz", "ru", "zh"]);
  });
});
