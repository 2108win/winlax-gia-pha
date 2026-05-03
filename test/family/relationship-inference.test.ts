import { describe, expect, it } from "vitest";
import { inferRelationshipInserts } from "@/lib/family/relationship-inference";

const types = [
  { id: "type-father", code: "father" },
  { id: "type-mother", code: "mother" },
  { id: "type-child", code: "child" },
  { id: "type-spouse", code: "spouse" },
  { id: "type-sibling", code: "sibling" },
];

const base = {
  tree_id: "tree-1",
  notes: null,
};

describe("inferRelationshipInserts", () => {
  it("shares existing parents when two people are marked as siblings", () => {
    const inserts = inferRelationshipInserts({
      treeId: "tree-1",
      relationshipTypes: types,
      existingRelationships: [
        {
          ...base,
          id: "r1",
          person_a_id: "father-1",
          person_b_id: "child-a",
          relationship_type_id: "type-father",
          relationship_code: "father",
          relationship_label: "Cha",
        },
        {
          ...base,
          id: "r2",
          person_a_id: "mother-1",
          person_b_id: "child-b",
          relationship_type_id: "type-mother",
          relationship_code: "mother",
          relationship_label: "Mẹ",
        },
      ],
      baseRelationship: {
        ...base,
        person_a_id: "child-a",
        person_b_id: "child-b",
        relationship_type_id: "type-sibling",
        relationship_code: "sibling",
      },
    });

    expect(inserts).toEqual([
      expect.objectContaining({
        person_a_id: "child-a",
        person_b_id: "child-b",
        relationship_type_id: "type-sibling",
      }),
      expect.objectContaining({
        person_a_id: "father-1",
        person_b_id: "child-b",
        relationship_type_id: "type-child",
      }),
      expect.objectContaining({
        person_a_id: "mother-1",
        person_b_id: "child-a",
        relationship_type_id: "type-child",
      }),
    ]);
  });

  it("shares existing children when two people become spouses", () => {
    const inserts = inferRelationshipInserts({
      treeId: "tree-1",
      relationshipTypes: types,
      existingRelationships: [
        {
          ...base,
          id: "r1",
          person_a_id: "parent-a",
          person_b_id: "child-1",
          relationship_type_id: "type-child",
          relationship_code: "child",
          relationship_label: "Con",
        },
      ],
      baseRelationship: {
        ...base,
        person_a_id: "parent-a",
        person_b_id: "parent-b",
        relationship_type_id: "type-spouse",
        relationship_code: "spouse",
      },
    });

    expect(inserts).toEqual([
      expect.objectContaining({
        person_a_id: "parent-a",
        person_b_id: "parent-b",
        relationship_type_id: "type-spouse",
      }),
      expect.objectContaining({
        person_a_id: "parent-b",
        person_b_id: "child-1",
        relationship_type_id: "type-child",
      }),
    ]);
  });

  it("adds a new child to existing spouses of the selected parent", () => {
    const inserts = inferRelationshipInserts({
      treeId: "tree-1",
      relationshipTypes: types,
      existingRelationships: [
        {
          ...base,
          id: "r1",
          person_a_id: "parent-a",
          person_b_id: "parent-b",
          relationship_type_id: "type-spouse",
          relationship_code: "spouse",
          relationship_label: "Vợ/chồng",
        },
      ],
      baseRelationship: {
        ...base,
        person_a_id: "parent-a",
        person_b_id: "child-1",
        relationship_type_id: "type-child",
        relationship_code: "child",
      },
    });

    expect(inserts).toEqual([
      expect.objectContaining({
        person_a_id: "parent-a",
        person_b_id: "child-1",
        relationship_type_id: "type-child",
      }),
      expect.objectContaining({
        person_a_id: "parent-b",
        person_b_id: "child-1",
        relationship_type_id: "type-child",
      }),
    ]);
  });

  it("adds a new parent to existing siblings of the selected child", () => {
    const inserts = inferRelationshipInserts({
      treeId: "tree-1",
      relationshipTypes: types,
      existingRelationships: [
        {
          ...base,
          id: "r1",
          person_a_id: "child-a",
          person_b_id: "child-b",
          relationship_type_id: "type-sibling",
          relationship_code: "sibling",
          relationship_label: "Anh/chị/em ruột",
        },
      ],
      baseRelationship: {
        ...base,
        person_a_id: "parent-1",
        person_b_id: "child-a",
        relationship_type_id: "type-father",
        relationship_code: "father",
      },
    });

    expect(inserts).toEqual([
      expect.objectContaining({
        person_a_id: "parent-1",
        person_b_id: "child-a",
        relationship_type_id: "type-father",
      }),
      expect.objectContaining({
        person_a_id: "parent-1",
        person_b_id: "child-b",
        relationship_type_id: "type-child",
      }),
    ]);
  });

  it("links children of the same parent as siblings", () => {
    const inserts = inferRelationshipInserts({
      treeId: "tree-1",
      relationshipTypes: types,
      existingRelationships: [
        {
          ...base,
          id: "r1",
          person_a_id: "parent-1",
          person_b_id: "child-a",
          relationship_type_id: "type-child",
          relationship_code: "child",
          relationship_label: "Con",
        },
      ],
      baseRelationship: {
        ...base,
        person_a_id: "parent-1",
        person_b_id: "child-b",
        relationship_type_id: "type-child",
        relationship_code: "child",
      },
    });

    expect(inserts).toEqual([
      expect.objectContaining({
        person_a_id: "parent-1",
        person_b_id: "child-b",
        relationship_type_id: "type-child",
      }),
      expect.objectContaining({
        person_a_id: "child-b",
        person_b_id: "child-a",
        relationship_type_id: "type-sibling",
      }),
    ]);
  });

  it("does not infer duplicate semantic parent-child or reverse spouse links", () => {
    const inserts = inferRelationshipInserts({
      treeId: "tree-1",
      relationshipTypes: types,
      existingRelationships: [
        {
          ...base,
          id: "r1",
          person_a_id: "parent-a",
          person_b_id: "parent-b",
          relationship_type_id: "type-spouse",
          relationship_code: "spouse",
          relationship_label: "Vợ/chồng",
        },
        {
          ...base,
          id: "r2",
          person_a_id: "parent-b",
          person_b_id: "child-1",
          relationship_type_id: "type-father",
          relationship_code: "father",
          relationship_label: "Cha",
        },
      ],
      baseRelationship: {
        ...base,
        person_a_id: "parent-a",
        person_b_id: "child-1",
        relationship_type_id: "type-child",
        relationship_code: "child",
      },
    });

    expect(inserts).toEqual([
      expect.objectContaining({
        person_a_id: "parent-a",
        person_b_id: "child-1",
        relationship_type_id: "type-child",
      }),
    ]);
  });
});
