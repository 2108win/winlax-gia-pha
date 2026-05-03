import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("combines strings, arrays, and conditional class maps", () => {
    expect(
      cn("btn", ["btn-sm", false && "hidden"], {
        "btn-primary": true,
        "btn-outline": false,
      }),
    ).toBe("btn btn-sm btn-primary");
  });

  it("lets later Tailwind classes override earlier conflicting classes", () => {
    expect(cn("px-2 py-1 text-sm", "px-4 text-lg")).toBe(
      "py-1 px-4 text-lg",
    );
  });
});
