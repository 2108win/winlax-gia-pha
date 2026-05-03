import { describe, expect, it } from "vitest";
import { buildCenteredGraph, buildFullGraph } from "@/lib/tree/build-graph";

const people = [
  {
    id: "a",
    tree_id: "t",
    full_name: "A",
    other_names: null,
    gender: null,
    birth_date: null,
    death_date: null,
    notes: null,
    hometown: null,
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  },
  {
    id: "b",
    tree_id: "t",
    full_name: "B",
    other_names: null,
    gender: null,
    birth_date: null,
    death_date: null,
    notes: null,
    hometown: null,
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  },
  {
    id: "c",
    tree_id: "t",
    full_name: "C",
    other_names: null,
    gender: null,
    birth_date: null,
    death_date: null,
    notes: null,
    hometown: null,
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  },
];

const relationships = [
  {
    id: "r1",
    tree_id: "t",
    person_a_id: "a",
    person_b_id: "b",
    relationship_type_id: "father",
    relationship_code: "father",
    relationship_label: "Cha",
    notes: null,
  },
  {
    id: "r2",
    tree_id: "t",
    person_a_id: "b",
    person_b_id: "c",
    relationship_type_id: "spouse",
    relationship_code: "spouse",
    relationship_label: "Vợ/chồng",
    notes: null,
  },
];

describe("buildCenteredGraph", () => {
  it("includes the center and first-radius relationships", () => {
    const graph = buildCenteredGraph({
      centerPersonId: "b",
      people,
      relationships,
      radius: 1,
    });

    expect(graph.nodes.map((node) => node.id).sort()).toEqual(["a", "b", "c"]);
    expect(graph.edges).toHaveLength(2);
  });

  it("returns an empty graph for a missing center", () => {
    const graph = buildCenteredGraph({
      centerPersonId: "missing",
      people,
      relationships,
      radius: 1,
    });

    expect(graph.nodes).toEqual([]);
    expect(graph.edges).toEqual([]);
  });
});

describe("buildFullGraph", () => {
  it("includes every person and every relationship between known people", () => {
    const graph = buildFullGraph({
      people: [
        ...people,
        {
          ...people[0],
          id: "d",
          full_name: "D",
        },
      ],
      relationships,
    });

    expect(graph.nodes.map((node) => node.id).sort()).toEqual([
      "a",
      "b",
      "c",
      "d",
    ]);
    expect(graph.edges.map((edge) => edge.id).sort()).toEqual(["r1", "r2"]);
  });
});
