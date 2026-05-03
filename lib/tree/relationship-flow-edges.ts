import { MarkerType, type Edge } from "@xyflow/react";
import type { Relationship } from "@/lib/family/types";
import type { TreeGraphEdge } from "@/lib/tree/build-graph";
import type { TreeNodePosition } from "@/lib/tree/layout-family-graph";

export type RelationshipEdgeTone =
  | "lineage"
  | "partner"
  | "sibling"
  | "support"
  | "other";

export type RelationshipFlowEdgeData = {
  relationshipCode: string;
  relationshipLabel: string;
  laneOffset: number;
  laneIndex: number;
  laneCount: number;
  tone: RelationshipEdgeTone;
};

type BuildRelationshipFlowEdgesInput = {
  graphEdges: TreeGraphEdge[];
  relationships: Relationship[];
  nodePositions: Map<string, TreeNodePosition>;
};

const lineageCodes = new Set(["father", "mother", "child"]);
const partnerCodes = new Set([
  "spouse",
  "divorced_spouse",
  "remarried_spouse",
]);
const supportCodes = new Set(["guardian", "ward", "adoptive_parent"]);

function pairKey(firstId: string, secondId: string) {
  return [firstId, secondId].sort().join(":");
}

function getTone(code: string): RelationshipEdgeTone {
  if (lineageCodes.has(code)) return "lineage";
  if (partnerCodes.has(code)) return "partner";
  if (code === "sibling") return "sibling";
  if (supportCodes.has(code)) return "support";
  return "other";
}

function getStroke(tone: RelationshipEdgeTone) {
  if (tone === "lineage") return "#36556b";
  if (tone === "partner") return "#7c6f56";
  if (tone === "sibling") return "#64748b";
  if (tone === "support") return "#5b6472";
  return "#8a94a6";
}

function getLaneOffset(index: number, count: number) {
  return (index - (count - 1) / 2) * 28;
}

function getSideHandles({
  source,
  target,
  nodePositions,
}: {
  source: string;
  target: string;
  nodePositions: Map<string, TreeNodePosition>;
}) {
  const sourcePosition = nodePositions.get(source);
  const targetPosition = nodePositions.get(target);
  const sourceIsLeft =
    !sourcePosition || !targetPosition || sourcePosition.x <= targetPosition.x;

  return sourceIsLeft
    ? {
        sourceHandle: "source-right",
        targetHandle: "target-left",
      }
    : {
        sourceHandle: "source-left",
        targetHandle: "target-right",
      };
}

export function buildRelationshipFlowEdges({
  graphEdges,
  relationships,
  nodePositions,
}: BuildRelationshipFlowEdgesInput): Edge<RelationshipFlowEdgeData>[] {
  const relationshipsById = new Map(
    relationships.map((relationship) => [relationship.id, relationship]),
  );
  const groupCounts = new Map<string, number>();
  const groupIndexes = new Map<string, number>();

  for (const edge of graphEdges) {
    const key = pairKey(edge.source, edge.target);
    groupCounts.set(key, (groupCounts.get(key) ?? 0) + 1);
  }

  return graphEdges.map((edge) => {
    const relationship = relationshipsById.get(edge.id);
    const code = relationship?.relationship_code ?? "custom";
    const tone = getTone(code);
    const key = pairKey(edge.source, edge.target);
    const laneIndex = groupIndexes.get(key) ?? 0;
    const laneCount = groupCounts.get(key) ?? 1;
    const laneOffset = getLaneOffset(laneIndex, laneCount);
    const stroke = getStroke(tone);

    groupIndexes.set(key, laneIndex + 1);

    const handles =
      tone === "lineage"
        ? {
            sourceHandle: "source-bottom",
            targetHandle: "target-top",
          }
        : getSideHandles({
            nodePositions,
            source: edge.source,
            target: edge.target,
          });

    return {
      ...handles,
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.label,
      type: "relationship",
      interactionWidth: 24,
      markerEnd:
        tone === "lineage"
          ? {
              color: stroke,
              height: 18,
              type: MarkerType.ArrowClosed,
              width: 18,
            }
          : undefined,
      data: {
        laneCount,
        laneIndex,
        laneOffset,
        relationshipCode: code,
        relationshipLabel: edge.label,
        tone,
      },
      style: {
        stroke,
        strokeDasharray: tone === "sibling" ? "6 6" : undefined,
        strokeLinecap: "round",
        strokeWidth: tone === "lineage" ? 2.6 : 2,
      },
    };
  });
}
