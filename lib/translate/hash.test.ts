import { describe, expect, it } from "vitest";
import { dishSourceHash } from "./hash";

const dish = { name: "김치찌개", description: "묵은지 찌개", ingredients: ["돼지고기", "두부"] };

describe("dishSourceHash", () => {
  it("is stable for the same text, so translations are reused", () => {
    expect(dishSourceHash(dish)).toBe(dishSourceHash({ ...dish, ingredients: [...dish.ingredients] }));
  });
  it("changes when the owner edits the dish, so it gets translated again", () => {
    expect(dishSourceHash({ ...dish, description: "묵은지 찌개. 공깃밥 포함." })).not.toBe(dishSourceHash(dish));
  });
});
