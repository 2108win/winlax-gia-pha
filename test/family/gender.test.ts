import { describe, expect, it } from "vitest";
import { genderOptions, getGenderMeta, normalizeGender } from "@/lib/family/gender";

describe("gender helpers", () => {
  it("exposes exactly three selectable gender values", () => {
    expect(genderOptions.map((option) => option.value)).toEqual([
      "Nam",
      "Nữ",
      "Không xác định",
    ]);
  });

  it("normalizes empty or unknown values to unknown", () => {
    expect(normalizeGender(null)).toBe("Không xác định");
    expect(normalizeGender("")).toBe("Không xác định");
    expect(normalizeGender("Khác")).toBe("Không xác định");
  });

  it("returns display metadata for known values", () => {
    expect(getGenderMeta("Nam")).toMatchObject({
      label: "Nam",
      toneClassName: "badge-info",
    });
    expect(getGenderMeta("Nữ")).toMatchObject({
      label: "Nữ",
      toneClassName: "badge-secondary",
    });
  });
});
