import { describe, expect, it } from "vitest";
import { layoutFamilyGraph } from "@/lib/tree/layout-family-graph";
import type { Relationship } from "@/lib/family/types";
import type { TreeGraphNode } from "@/lib/tree/build-graph";

const nodes: TreeGraphNode[] = [
  { id: "father", label: "Cha", depth: 0 },
  { id: "mother", label: "Mẹ", depth: 0 },
  { id: "child-1", label: "Con cả", depth: 1 },
  { id: "child-2", label: "Con thứ", depth: 1 },
];

const relationships: Relationship[] = [
  {
    id: "spouse",
    tree_id: "tree",
    person_a_id: "father",
    person_b_id: "mother",
    relationship_type_id: "spouse",
    relationship_code: "spouse",
    relationship_label: "Vợ/chồng",
    notes: null,
  },
  {
    id: "father-child-1",
    tree_id: "tree",
    person_a_id: "father",
    person_b_id: "child-1",
    relationship_type_id: "father",
    relationship_code: "father",
    relationship_label: "Cha",
    notes: null,
  },
  {
    id: "father-child-2",
    tree_id: "tree",
    person_a_id: "father",
    person_b_id: "child-2",
    relationship_type_id: "father",
    relationship_code: "father",
    relationship_label: "Cha",
    notes: null,
  },
  {
    id: "sibling",
    tree_id: "tree",
    person_a_id: "child-1",
    person_b_id: "child-2",
    relationship_type_id: "sibling",
    relationship_code: "sibling",
    relationship_label: "Anh/chị/em ruột",
    notes: null,
  },
];

describe("layoutFamilyGraph", () => {
  it("keeps family generations readable with wide sibling spacing", () => {
    const positions = layoutFamilyGraph({ nodes, relationships });
    const byId = new Map(positions.map((position) => [position.id, position]));

    const father = byId.get("father")!;
    const mother = byId.get("mother")!;
    const child1 = byId.get("child-1")!;
    const child2 = byId.get("child-2")!;

    expect(positions.map((position) => position.id).sort()).toEqual([
      "child-1",
      "child-2",
      "father",
      "mother",
    ]);
    expect(mother.y).toBe(father.y);
    expect(child1.y).toBeGreaterThan(father.y);
    expect(child2.y).toBe(child1.y);
    expect(Math.abs(child2.x - child1.x)).toBeGreaterThanOrEqual(260);
  });
});
