import { Graph, layout } from "@dagrejs/dagre";
import type { Relationship } from "@/lib/family/types";
import type { TreeGraphNode } from "@/lib/tree/build-graph";

type LayoutFamilyGraphInput = {
  nodes: TreeGraphNode[];
  relationships: Relationship[];
};

export type TreeNodePosition = {
  id: string;
  x: number;
  y: number;
};

const nodeWidth = 220;
const nodeHeight = 82;
const rowGap = 190;
const nodeGap = 280;
const marginX = 80;
const marginY = 48;

const parentChildCodes = new Set(["father", "mother", "child"]);
const closeFamilyCodes = new Set([
  "spouse",
  "divorced_spouse",
  "remarried_spouse",
  "sibling",
]);

function getLayoutEdges(relationships: Relationship[], nodeIds: Set<string>) {
  return relationships.filter(
    (relationship) =>
      nodeIds.has(relationship.person_a_id) &&
      nodeIds.has(relationship.person_b_id),
  );
}

function getRelationshipWeight(code: string) {
  if (parentChildCodes.has(code)) return 8;
  if (closeFamilyCodes.has(code)) return 4;
  return 1;
}

function enforceRowSpacing(positions: TreeNodePosition[]) {
  const rows = new Map<number, TreeNodePosition[]>();

  for (const position of positions) {
    const row = rows.get(position.y) ?? [];

    row.push(position);
    rows.set(position.y, row);
  }

  for (const row of rows.values()) {
    row.sort((first, second) => first.x - second.x);

    let nextX = row[0]?.x ?? marginX;
    for (const position of row) {
      position.x = Math.max(position.x, nextX);
      nextX = position.x + nodeGap;
    }
  }
}

export function layoutFamilyGraph({
  nodes,
  relationships,
}: LayoutFamilyGraphInput): TreeNodePosition[] {
  const nodeIds = new Set(nodes.map((node) => node.id));
  const graph = new Graph();

  graph.setGraph({
    acyclicer: "greedy",
    marginx: marginX,
    marginy: marginY,
    nodesep: 110,
    rankdir: "TB",
    ranksep: 155,
  });
  graph.setDefaultEdgeLabel(() => ({}));

  for (const node of nodes) {
    graph.setNode(node.id, {
      height: nodeHeight,
      width: nodeWidth,
    });
  }

  for (const relationship of getLayoutEdges(relationships, nodeIds)) {
    graph.setEdge(relationship.person_a_id, relationship.person_b_id, {
      minlen: 1,
      weight: getRelationshipWeight(relationship.relationship_code),
    });
  }

  layout(graph);

  const positions = nodes.map((node, index) => {
    const dagreNode = graph.node(node.id) as
      | { x?: number; y?: number }
      | undefined;

    return {
      id: node.id,
      x:
        typeof dagreNode?.x === "number"
          ? Math.round(dagreNode.x - nodeWidth / 2)
          : marginX + index * nodeGap,
      y: marginY + node.depth * rowGap,
    };
  });

  enforceRowSpacing(positions);

  return positions;
}
