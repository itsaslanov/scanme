import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/owner/en";
import { ko } from "@/lib/i18n/owner/ko";
import { RESTAURANT_NAME_MAX, restaurantNameError } from "./restaurant-name";

describe("restaurantNameError", () => {
  it("accepts names up to 40 characters", () => {
    expect(RESTAURANT_NAME_MAX).toBe(40);
    expect(restaurantNameError("한옥 키친")).toBeNull();
    expect(restaurantNameError("a".repeat(40))).toBeNull();
  });

  it("asks for a name when it is empty", () => {
    expect(restaurantNameError("")).toBe("err.restaurantNameRequired");
  });

  it("refuses a name over 40 characters, with the sign-up message", () => {
    expect(restaurantNameError("a".repeat(41))).toBe("err.restaurantNameTooLong");
    expect(restaurantNameError("가".repeat(41))).toBe("err.restaurantNameTooLong");
    expect(en["err.restaurantNameTooLong"]).toContain("40");
    expect(ko["err.restaurantNameTooLong"]).toContain("40");
  });
});
