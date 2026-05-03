import { describe, expect, it } from "vitest";
import { normalizeImportRows } from "@/lib/import/normalize";

describe("normalizeImportRows", () => {
  it("accepts simple person rows", () => {
    const result = normalizeImportRows([
      { code: "p1", full_name: "Nguyen Van A" },
    ]);

    expect(result.people).toEqual([
      expect.objectContaining({ code: "p1", full_name: "Nguyen Van A" }),
    ]);
    expect(result.errors).toEqual([]);
  });

  it("reports rows missing full_name", () => {
    const result = normalizeImportRows([{ code: "p1" }]);

    expect(result.people).toEqual([]);
    expect(result.errors[0]).toEqual({ row: 2, message: "Thiếu họ tên" });
  });

  it("creates father relationship references from code columns", () => {
    const result = normalizeImportRows([
      { code: "father", full_name: "Cha" },
      { code: "child", full_name: "Con", father: "father" },
    ]);

    expect(result.relationships).toEqual([
      { fromCode: "father", toCode: "child", typeCode: "father" },
    ]);
  });
});
