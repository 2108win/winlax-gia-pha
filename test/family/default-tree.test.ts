import { describe, expect, it } from "vitest";
import { createDefaultTreeForUser } from "@/lib/family/default-tree";

describe("default family tree creation", () => {
  it("inserts the tree before selecting it so INSERT RETURNING does not hit RLS", async () => {
    const calls: Array<{ name: string; payload?: unknown }> = [];
    const tree = {
      id: "tree-1",
      name: "Gia phả gia đình",
      slug: null,
      visibility: "private" as const,
      share_token: "share-token",
      owner_id: "user-1",
    };

    const supabase = {
      from(table: string) {
        if (table === "family_trees") {
          return {
            async insert(payload: unknown) {
              calls.push({ name: "insertTree", payload });
              return { error: null };
            },
            select(columns: string) {
              calls.push({ name: "selectTree", payload: columns });
              return {
                eq(column: string, value: string) {
                  calls.push({
                    name: "selectTreeById",
                    payload: { column, value },
                  });
                  return {
                    async single() {
                      return { data: tree, error: null };
                    },
                  };
                },
              };
            },
          };
        }

        return {
          async insert(payload: unknown) {
            calls.push({ name: "insertMembership", payload });
            return { error: null };
          },
        };
      },
    };

    const result = await createDefaultTreeForUser(supabase, "user-1", "tree-1");

    expect(calls.map((call) => call.name)).toEqual([
      "insertTree",
      "insertMembership",
      "selectTree",
      "selectTreeById",
    ]);
    expect(calls[0].payload).toMatchObject({
      id: "tree-1",
      name: "Gia phả gia đình",
      owner_id: "user-1",
      visibility: "private",
    });
    expect(calls[1].payload).toMatchObject({
      tree_id: "tree-1",
      user_id: "user-1",
      role: "owner",
      status: "active",
    });
    expect(result).toEqual({ tree, role: "owner" });
  });
});
