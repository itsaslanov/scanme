import { describe, expect, it } from "vitest";
import { deriveAreaLabel } from "./area-label";

describe("deriveAreaLabel", () => {
  it("turns a road address into city + area (owner panel example)", () => {
    expect(deriveAreaLabel("부산 부산진구 황령대로 100, 2층")).toBe("부산 황령");
  });
  it("keeps short road names whole", () => {
    expect(deriveAreaLabel("서울 종로구 종로 1")).toBe("서울 종로");
  });
  it("falls back to the city when there is no road name", () => {
    expect(deriveAreaLabel("부산")).toBe("부산");
  });
  it("returns an empty string for an empty address", () => {
    expect(deriveAreaLabel("")).toBe("");
  });
});
