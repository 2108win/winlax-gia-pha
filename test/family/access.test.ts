import { describe, expect, it } from "vitest";
import { canEditTree, canManageTree, canViewTree } from "@/lib/family/access";

describe("family tree access helpers", () => {
  it("lets anonymous users view public trees only", () => {
    expect(
      canViewTree({
        visibility: "public",
        role: null,
        hasShareToken: false,
      }),
    ).toBe(true);
    expect(
      canViewTree({
        visibility: "private",
        role: null,
        hasShareToken: false,
      }),
    ).toBe(false);
  });

  it("lets share-token visitors view link-visible trees", () => {
    expect(
      canViewTree({
        visibility: "link",
        role: null,
        hasShareToken: true,
      }),
    ).toBe(true);
    expect(
      canViewTree({
        visibility: "link",
        role: null,
        hasShareToken: false,
      }),
    ).toBe(false);
  });

  it("lets active members view private trees", () => {
    expect(
      canViewTree({
        visibility: "private",
        role: "viewer",
        hasShareToken: false,
      }),
    ).toBe(true);
  });

  it("limits editing to editors and owners", () => {
    expect(canEditTree("viewer")).toBe(false);
    expect(canEditTree("editor")).toBe(true);
    expect(canEditTree("owner")).toBe(true);
    expect(canEditTree(null)).toBe(false);
  });

  it("limits management to owners", () => {
    expect(canManageTree("editor")).toBe(false);
    expect(canManageTree("owner")).toBe(true);
  });
});
