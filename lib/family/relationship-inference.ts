const parentCodes = new Set(["father", "mother", "child"]);
const spouseCodes = new Set(["spouse", "divorced_spouse", "remarried_spouse"]);
const symmetricCodes = new Set([...spouseCodes, "sibling"]);

type RelationshipTypeOption = {
  id: string;
  code: string;
};

export type RelationshipInsert = {
  tree_id: string;
  person_a_id: string;
  person_b_id: string;
  relationship_type_id: string;
  notes?: string | null;
};

export type RelationshipLink = RelationshipInsert & {
  id?: string;
  relationship_code: string;
  relationship_label?: string | null;
};

type InferRelationshipInsertsInput = {
  treeId: string;
  relationshipTypes: RelationshipTypeOption[];
  existingRelationships: RelationshipLink[];
  baseRelationship: RelationshipLink;
};

function pairKey(a: string, b: string) {
  return [a, b].sort().join(":");
}

function exactKey(relationship: RelationshipInsert) {
  return [
    relationship.tree_id,
    relationship.person_a_id,
    relationship.person_b_id,
    relationship.relationship_type_id,
  ].join(":");
}

function semanticKey(relationship: RelationshipLink) {
  if (symmetricCodes.has(relationship.relationship_code)) {
    return [
      relationship.tree_id,
      relationship.relationship_code,
      pairKey(relationship.person_a_id, relationship.person_b_id),
    ].join(":");
  }

  if (parentCodes.has(relationship.relationship_code)) {
    return [
      relationship.tree_id,
      "parent-child",
      relationship.person_a_id,
      relationship.person_b_id,
    ].join(":");
  }

  return exactKey(relationship);
}

function getOtherPerson(relationship: RelationshipLink, personId: string) {
  if (relationship.person_a_id === personId) return relationship.person_b_id;
  if (relationship.person_b_id === personId) return relationship.person_a_id;
  return null;
}

function uniqueValues(values: string[]) {
  return [...new Set(values)];
}

function toRelationshipInsert(relationship: RelationshipLink) {
  return {
    tree_id: relationship.tree_id,
    person_a_id: relationship.person_a_id,
    person_b_id: relationship.person_b_id,
    relationship_type_id: relationship.relationship_type_id,
    notes: relationship.notes ?? null,
  } satisfies RelationshipInsert;
}

export function inferRelationshipInserts({
  treeId,
  relationshipTypes,
  existingRelationships,
  baseRelationship,
}: InferRelationshipInsertsInput) {
  const childType = relationshipTypes.find((type) => type.code === "child");
  const siblingType = relationshipTypes.find((type) => type.code === "sibling");
  const allRelationships = [...existingRelationships, baseRelationship];
  const exactKeys = new Set(existingRelationships.map(exactKey));
  const semanticKeys = new Set(existingRelationships.map(semanticKey));
  const inserts: RelationshipLink[] = [];

  function addRelationship(
    relationship: RelationshipLink,
    options: { skipSemanticDuplicates?: boolean } = {},
  ) {
    if (relationship.person_a_id === relationship.person_b_id) return;

    const nextExactKey = exactKey(relationship);
    const nextSemanticKey = semanticKey(relationship);

    if (exactKeys.has(nextExactKey)) return;
    if (options.skipSemanticDuplicates && semanticKeys.has(nextSemanticKey)) {
      return;
    }

    exactKeys.add(nextExactKey);
    semanticKeys.add(nextSemanticKey);
    inserts.push(relationship);
  }

  function addInferredParentChild(parentId: string, childId: string) {
    if (!childType) return;

    addRelationship(
      {
        tree_id: treeId,
        person_a_id: parentId,
        person_b_id: childId,
        relationship_type_id: childType.id,
        relationship_code: "child",
        notes: null,
      },
      { skipSemanticDuplicates: true },
    );
  }

  function addInferredSibling(personAId: string, personBId: string) {
    if (!siblingType) return;

    addRelationship(
      {
        tree_id: treeId,
        person_a_id: personAId,
        person_b_id: personBId,
        relationship_type_id: siblingType.id,
        relationship_code: "sibling",
        notes: null,
      },
      { skipSemanticDuplicates: true },
    );
  }

  function parentIdsOf(childId: string) {
    return uniqueValues(
      allRelationships
        .filter((relationship) =>
          parentCodes.has(relationship.relationship_code),
        )
        .filter((relationship) => relationship.person_b_id === childId)
        .map((relationship) => relationship.person_a_id),
    );
  }

  function childIdsOf(parentId: string) {
    return uniqueValues(
      allRelationships
        .filter((relationship) =>
          parentCodes.has(relationship.relationship_code),
        )
        .filter((relationship) => relationship.person_a_id === parentId)
        .map((relationship) => relationship.person_b_id),
    );
  }

  function spouseIdsOf(personId: string) {
    return uniqueValues(
      allRelationships
        .filter((relationship) =>
          spouseCodes.has(relationship.relationship_code),
        )
        .map((relationship) => getOtherPerson(relationship, personId))
        .filter((id): id is string => Boolean(id)),
    );
  }

  function siblingIdsOf(personId: string) {
    return uniqueValues(
      allRelationships
        .filter((relationship) => relationship.relationship_code === "sibling")
        .map((relationship) => getOtherPerson(relationship, personId))
        .filter((id): id is string => Boolean(id)),
    );
  }

  addRelationship(baseRelationship, {
    skipSemanticDuplicates: symmetricCodes.has(
      baseRelationship.relationship_code,
    ),
  });

  if (baseRelationship.relationship_code === "sibling") {
    const personAId = baseRelationship.person_a_id;
    const personBId = baseRelationship.person_b_id;

    for (const parentId of parentIdsOf(personAId)) {
      addInferredParentChild(parentId, personBId);
    }

    for (const parentId of parentIdsOf(personBId)) {
      addInferredParentChild(parentId, personAId);
    }
  }

  if (spouseCodes.has(baseRelationship.relationship_code)) {
    const spouseAId = baseRelationship.person_a_id;
    const spouseBId = baseRelationship.person_b_id;

    for (const childId of childIdsOf(spouseAId)) {
      addInferredParentChild(spouseBId, childId);
    }

    for (const childId of childIdsOf(spouseBId)) {
      addInferredParentChild(spouseAId, childId);
    }
  }

  if (parentCodes.has(baseRelationship.relationship_code)) {
    const parentId = baseRelationship.person_a_id;
    const childId = baseRelationship.person_b_id;

    for (const spouseId of spouseIdsOf(parentId)) {
      addInferredParentChild(spouseId, childId);
    }

    for (const siblingId of siblingIdsOf(childId)) {
      addInferredParentChild(parentId, siblingId);
    }

    for (const existingChildId of childIdsOf(parentId)) {
      addInferredSibling(childId, existingChildId);
    }
  }

  return inserts.map(toRelationshipInsert);
}
