import { describe, expect, it } from "vitest";
import { capItems, capText, SEND_CAPS } from "./caps";

describe("capText", () => {
  it("leaves text within the limit as it is", () => {
    expect(capText("김치찌개", SEND_CAPS.dishName)).toBe("김치찌개");
    expect(capText("a".repeat(60), SEND_CAPS.dishName)).toBe("a".repeat(60));
  });

  it("cuts longer text to the limit", () => {
    expect(capText("a".repeat(61), SEND_CAPS.dishName)).toBe("a".repeat(60));
    expect(capText("묵".repeat(800), SEND_CAPS.dishDescription)).toHaveLength(500);
  });

  it("never cuts an emoji in half", () => {
    const cut = capText("🌶️".repeat(40), 3);
    expect(Array.from(cut)).toHaveLength(3);
    expect(cut).not.toMatch(/[\uD800-\uDBFF]$/);
  });
});

describe("capItems", () => {
  it("sends everything when under the cap", () => {
    expect(capItems([1, 2, 3], SEND_CAPS.dishesPerRun)).toEqual({ now: [1, 2, 3], later: 0 });
  });

  it("sends the first ones and leaves the rest for the next run", () => {
    const dishes = Array.from({ length: 130 }, (_, i) => i);
    const { now, later } = capItems(dishes, SEND_CAPS.dishesPerRun);
    expect(now).toEqual(dishes.slice(0, 100));
    expect(later).toBe(30);
  });
});

describe("SEND_CAPS", () => {
  it("match what the owner forms accept", () => {
    expect(SEND_CAPS).toMatchObject({ dishName: 60, dishDescription: 500, categoryName: 30, restaurantName: 40 });
  });
});
