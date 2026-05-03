import type { Person, Relationship } from "@/lib/family/types";

type BuildCenteredGraphInput = {
  centerPersonId: string;
  people: Person[];
  relationships: Relationship[];
  radius: number;
};

type BuildFullGraphInput = {
  people: Person[];
  relationships: Relationship[];
};

export type TreeGraphNode = {
  id: string;
  label: string;
  depth: number;
};

export type TreeGraphEdge = {
  id: string;
  source: string;
  target: string;
  label: string;
};

export function buildCenteredGraph({
  centerPersonId,
  people,
  relationships,
  radius,
}: BuildCenteredGraphInput) {
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const center = peopleById.get(centerPersonId);

  if (!center) {
    return { nodes: [] as TreeGraphNode[], edges: [] as TreeGraphEdge[] };
  }

  const selectedIds = new Set<string>([centerPersonId]);
  const depths = new Map<string, number>([[centerPersonId, 0]]);
  let frontier = [centerPersonId];

  for (let depth = 1; depth <= radius; depth += 1) {
    const nextFrontier: string[] = [];

    for (const id of frontier) {
      for (const relationship of relationships) {
        const neighbor =
          relationship.person_a_id === id
            ? relationship.person_b_id
            : relationship.person_b_id === id
              ? relationship.person_a_id
              : null;

        if (
          neighbor &&
          !selectedIds.has(neighbor) &&
          peopleById.has(neighbor)
        ) {
          selectedIds.add(neighbor);
          depths.set(neighbor, depth);
          nextFrontier.push(neighbor);
        }
      }
    }

    frontier = nextFrontier;
  }

  const nodes = [...selectedIds].map((id) => ({
    id,
    label: peopleById.get(id)!.full_name,
    depth: depths.get(id) ?? radius,
  }));

  const edges = relationships
    .filter(
      (relationship) =>
        selectedIds.has(relationship.person_a_id) &&
        selectedIds.has(relationship.person_b_id),
    )
    .map((relationship) => ({
      id: relationship.id,
      source: relationship.person_a_id,
      target: relationship.person_b_id,
      label: relationship.relationship_label,
    }));

  return { nodes, edges };
}

export function buildFullGraph({ people, relationships }: BuildFullGraphInput) {
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const knownRelationships = relationships.filter(
    (relationship) =>
      peopleById.has(relationship.person_a_id) &&
      peopleById.has(relationship.person_b_id),
  );
  const parentChildRelationships = knownRelationships.filter((relationship) =>
    ["father", "mother", "child"].includes(relationship.relationship_code),
  );
  const childIds = new Set(
    parentChildRelationships.map((relationship) => relationship.person_b_id),
  );
  const roots = people
    .map((person) => person.id)
    .filter((id) => !childIds.has(id));
  const depths = new Map<string, number>();
  const frontier = roots.length > 0 ? roots : people.map((person) => person.id);

  for (const id of frontier) {
    depths.set(id, 0);
  }

  const queue = [...frontier];
  while (queue.length > 0) {
    const parentId = queue.shift()!;
    const parentDepth = depths.get(parentId) ?? 0;

    for (const relationship of parentChildRelationships) {
      if (relationship.person_a_id !== parentId) continue;

      const nextDepth = parentDepth + 1;
      const currentDepth = depths.get(relationship.person_b_id);

      if (currentDepth === undefined || nextDepth > currentDepth) {
        depths.set(relationship.person_b_id, nextDepth);
        queue.push(relationship.person_b_id);
      }
    }
  }

  const nodes = people.map((person) => ({
    id: person.id,
    label: person.full_name,
    depth: depths.get(person.id) ?? 0,
  }));

  const edges = knownRelationships.map((relationship) => ({
    id: relationship.id,
    source: relationship.person_a_id,
    target: relationship.person_b_id,
    label: relationship.relationship_label,
  }));

  return { nodes, edges };
}
