import { MarkerType } from "@xyflow/react";
import { describe, expect, it } from "vitest";
import { buildRelationshipFlowEdges } from "@/lib/tree/relationship-flow-edges";
import type { Relationship } from "@/lib/family/types";
import type { TreeGraphEdge } from "@/lib/tree/build-graph";

const relationships: Relationship[] = [
  {
    id: "parent",
    tree_id: "tree",
    person_a_id: "father",
    person_b_id: "child",
    relationship_type_id: "father",
    relationship_code: "father",
    relationship_label: "Cha",
    notes: null,
  },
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
    id: "sibling",
    tree_id: "tree",
    person_a_id: "child",
    person_b_id: "sibling",
    relationship_type_id: "sibling",
    relationship_code: "sibling",
    relationship_label: "Anh/chị/em ruột",
    notes: null,
  },
  {
    id: "guardian",
    tree_id: "tree",
    person_a_id: "father",
    person_b_id: "child",
    relationship_type_id: "guardian",
    relationship_code: "guardian",
    relationship_label: "Người giám hộ",
    notes: null,
  },
];

const graphEdges: TreeGraphEdge[] = relationships.map((relationship) => ({
  id: relationship.id,
  source: relationship.person_a_id,
  target: relationship.person_b_id,
  label: relationship.relationship_label,
}));

const nodePositions = new Map([
  ["father", { id: "father", x: 0, y: 0 }],
  ["mother", { id: "mother", x: 320, y: 0 }],
  ["child", { id: "child", x: 80, y: 200 }],
  ["sibling", { id: "sibling", x: 360, y: 200 }],
]);

describe("buildRelationshipFlowEdges", () => {
  it("assigns clear handles and lane offsets by relationship kind", () => {
    const edges = buildRelationshipFlowEdges({
      graphEdges,
      nodePositions,
      relationships,
    });

    expect(edges.find((edge) => edge.id === "parent")).toMatchObject({
      sourceHandle: "source-bottom",
      targetHandle: "target-top",
      markerEnd: { type: MarkerType.ArrowClosed },
      data: expect.objectContaining({ tone: "lineage" }),
    });

    expect(edges.find((edge) => edge.id === "spouse")).toMatchObject({
      sourceHandle: "source-right",
      targetHandle: "target-left",
      markerEnd: undefined,
      data: expect.objectContaining({ tone: "partner" }),
    });

    expect(edges.find((edge) => edge.id === "sibling")).toMatchObject({
      sourceHandle: "source-right",
      targetHandle: "target-left",
      markerEnd: undefined,
      style: expect.objectContaining({ strokeDasharray: "6 6" }),
      data: expect.objectContaining({ tone: "sibling" }),
    });
  });

  it("separates multiple relationships between the same two people into lanes", () => {
    const edges = buildRelationshipFlowEdges({
      graphEdges,
      nodePositions,
      relationships,
    });
    const samePairOffsets = edges
      .filter((edge) => ["parent", "guardian"].includes(edge.id))
      .map((edge) => edge.data?.laneOffset);

    expect(new Set(samePairOffsets).size).toBe(2);
    expect(samePairOffsets).toContain(-14);
    expect(samePairOffsets).toContain(14);
  });
});
