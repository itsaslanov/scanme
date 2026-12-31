import { describe, expect, it } from "vitest";
import { dishSourceHash } from "./hash";

const dish = { name: "부리또(2pc)", description: "구운 또띠아와 모짜치즈", ingredients: ["또띠아", "치즈"] };

describe("dishSourceHash", () => {
  it("is stable for the same text, so translations are reused", () => {
    expect(dishSourceHash(dish)).toBe(dishSourceHash({ ...dish, ingredients: [...dish.ingredients] }));
  });
  it("changes when the owner edits the dish, so it gets translated again", () => {
    expect(dishSourceHash({ ...dish, description: "구운 또띠아와 모짜치즈. 사워크림 포함." })).not.toBe(dishSourceHash(dish));
  });
});
