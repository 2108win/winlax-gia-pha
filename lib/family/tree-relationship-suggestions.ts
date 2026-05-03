import type { RelationshipLink } from "@/lib/family/relationship-inference";
import type { Person, Relationship } from "@/lib/family/types";
import type { TreePersonAddMode } from "@/lib/family/tree-person-form";

export type ExistingRelationshipMode = Exclude<TreePersonAddMode, "root">;

export type ExistingPersonSuggestion = {
  person: Person;
  isSuggested: boolean;
  reason: string;
  score: number;
};

type GetExistingPersonSuggestionsInput = {
  mode: ExistingRelationshipMode;
  selectedPersonId: string;
  people: Person[];
  relationships: Relationship[];
};

type BuildExistingRelationshipMutationInput = {
  treeId: string;
  selectedPersonId: string;
  existingPersonId: string;
  relationshipTypeId: string;
  relationshipCode: string;
  mode: ExistingRelationshipMode;
};

const parentCodes = new Set(["father", "mother", "child"]);
const spouseCodes = new Set(["spouse", "divorced_spouse", "remarried_spouse"]);

function getYear(date: string | null) {
  if (!date) return null;
  const year = Number(date.slice(0, 4));
  return Number.isFinite(year) ? year : null;
}

function hasParentChildRelationship(
  relationships: Relationship[],
  parentId: string,
  childId: string,
) {
  return relationships.some(
    (relationship) =>
      parentCodes.has(relationship.relationship_code) &&
      relationship.person_a_id === parentId &&
      relationship.person_b_id === childId,
  );
}

function hasSpouseRelationship(
  relationships: Relationship[],
  firstPersonId: string,
  secondPersonId: string,
) {
  return relationships.some((relationship) => {
    if (!spouseCodes.has(relationship.relationship_code)) return false;

    return (
      (relationship.person_a_id === firstPersonId &&
        relationship.person_b_id === secondPersonId) ||
      (relationship.person_a_id === secondPersonId &&
        relationship.person_b_id === firstPersonId)
    );
  });
}

function hasSiblingRelationship(
  relationships: Relationship[],
  firstPersonId: string,
  secondPersonId: string,
) {
  return relationships.some((relationship) => {
    if (relationship.relationship_code !== "sibling") return false;

    return (
      (relationship.person_a_id === firstPersonId &&
        relationship.person_b_id === secondPersonId) ||
      (relationship.person_a_id === secondPersonId &&
        relationship.person_b_id === firstPersonId)
    );
  });
}

function isDirectParentOrChild(
  relationships: Relationship[],
  firstPersonId: string,
  secondPersonId: string,
) {
  return (
    hasParentChildRelationship(relationships, firstPersonId, secondPersonId) ||
    hasParentChildRelationship(relationships, secondPersonId, firstPersonId)
  );
}

function hasSharedParent(
  relationships: Relationship[],
  firstPersonId: string,
  secondPersonId: string,
) {
  const firstParents = new Set(
    relationships
      .filter(
        (relationship) =>
          parentCodes.has(relationship.relationship_code) &&
          relationship.person_b_id === firstPersonId,
      )
      .map((relationship) => relationship.person_a_id),
  );

  return relationships.some(
    (relationship) =>
      parentCodes.has(relationship.relationship_code) &&
      relationship.person_b_id === secondPersonId &&
      firstParents.has(relationship.person_a_id),
  );
}

function hasSharedChild(
  relationships: Relationship[],
  firstPersonId: string,
  secondPersonId: string,
) {
  const firstChildren = new Set(
    relationships
      .filter(
        (relationship) =>
          parentCodes.has(relationship.relationship_code) &&
          relationship.person_a_id === firstPersonId,
      )
      .map((relationship) => relationship.person_b_id),
  );

  return relationships.some(
    (relationship) =>
      parentCodes.has(relationship.relationship_code) &&
      relationship.person_a_id === secondPersonId &&
      firstChildren.has(relationship.person_b_id),
  );
}

function scoreCandidate({
  candidate,
  mode,
  relationships,
  selectedPerson,
}: {
  candidate: Person;
  mode: ExistingRelationshipMode;
  relationships: Relationship[];
  selectedPerson: Person;
}) {
  const selectedYear = getYear(selectedPerson.birth_date);
  const candidateYear = getYear(candidate.birth_date);
  const ageGap =
    selectedYear !== null && candidateYear !== null
      ? candidateYear - selectedYear
      : null;

  if (mode === "parent") {
    if (
      hasParentChildRelationship(relationships, candidate.id, selectedPerson.id)
    ) {
      return null;
    }

    if (
      hasParentChildRelationship(relationships, selectedPerson.id, candidate.id)
    ) {
      return null;
    }

    if (ageGap !== null && ageGap <= -12) {
      return {
        isSuggested: true,
        reason: "Lớn tuổi hơn người đang chọn",
        score: 80 + Math.min(Math.abs(ageGap), 40),
      };
    }

    return {
      isSuggested: false,
      reason: "Có thể chọn",
      score: ageGap === null ? 10 : Math.max(0, 20 - Math.abs(ageGap)),
    };
  }

  if (mode === "child") {
    if (
      hasParentChildRelationship(relationships, selectedPerson.id, candidate.id)
    ) {
      return null;
    }

    if (
      hasParentChildRelationship(relationships, candidate.id, selectedPerson.id)
    ) {
      return null;
    }

    if (ageGap !== null && ageGap >= 12) {
      return {
        isSuggested: true,
        reason: "Nhỏ tuổi hơn người đang chọn",
        score: 80 + Math.min(ageGap, 40),
      };
    }

    return {
      isSuggested: false,
      reason: "Có thể chọn",
      score: ageGap === null ? 10 : Math.max(0, 20 - Math.abs(ageGap)),
    };
  }

  if (mode === "sibling") {
    if (
      hasSiblingRelationship(relationships, selectedPerson.id, candidate.id)
    ) {
      return null;
    }

    if (isDirectParentOrChild(relationships, selectedPerson.id, candidate.id)) {
      return null;
    }

    if (hasSpouseRelationship(relationships, selectedPerson.id, candidate.id)) {
      return null;
    }

    if (hasSharedParent(relationships, selectedPerson.id, candidate.id)) {
      return {
        isSuggested: true,
        reason: "Có chung cha/mẹ",
        score: 95,
      };
    }

    if (ageGap !== null && Math.abs(ageGap) <= 20) {
      return {
        isSuggested: true,
        reason: "Tuổi gần nhau",
        score: 80 - Math.abs(ageGap),
      };
    }

    return {
      isSuggested: false,
      reason: "Có thể chọn",
      score: ageGap === null ? 10 : Math.max(0, 20 - Math.abs(ageGap)),
    };
  }

  if (hasSpouseRelationship(relationships, selectedPerson.id, candidate.id)) {
    return null;
  }

  if (isDirectParentOrChild(relationships, selectedPerson.id, candidate.id)) {
    return null;
  }

  if (hasSharedChild(relationships, selectedPerson.id, candidate.id)) {
    return {
      isSuggested: true,
      reason: "Đã có con chung trong cây",
      score: 95,
    };
  }

  if (ageGap !== null && Math.abs(ageGap) <= 15) {
    return {
      isSuggested: true,
      reason: "Tuổi gần nhau",
      score: 80 - Math.abs(ageGap),
    };
  }

  return { isSuggested: false, reason: "Có thể chọn", score: 10 };
}

export function getExistingPersonSuggestions({
  mode,
  selectedPersonId,
  people,
  relationships,
}: GetExistingPersonSuggestionsInput) {
  const selectedPerson = people.find(
    (person) => person.id === selectedPersonId,
  );

  if (!selectedPerson) return [];

  return people
    .filter((person) => person.id !== selectedPersonId)
    .map((candidate) => {
      const score = scoreCandidate({
        candidate,
        mode,
        relationships,
        selectedPerson,
      });

      if (!score) return null;

      return {
        person: candidate,
        isSuggested: score.isSuggested,
        reason: score.reason,
        score: score.score,
      } satisfies ExistingPersonSuggestion;
    })
    .filter((suggestion): suggestion is ExistingPersonSuggestion =>
      Boolean(suggestion),
    )
    .sort((first, second) => {
      if (second.score !== first.score) return second.score - first.score;
      return first.person.full_name.localeCompare(
        second.person.full_name,
        "vi",
      );
    });
}

export function buildExistingRelationshipMutation({
  treeId,
  selectedPersonId,
  existingPersonId,
  relationshipTypeId,
  relationshipCode,
  mode,
}: BuildExistingRelationshipMutationInput): RelationshipLink {
  const selectedIsSource = mode === "child" || mode === "sibling";

  return {
    tree_id: treeId,
    person_a_id: selectedIsSource ? selectedPersonId : existingPersonId,
    person_b_id: selectedIsSource ? existingPersonId : selectedPersonId,
    relationship_type_id: relationshipTypeId,
    relationship_code: relationshipCode,
    notes: null,
  };
}
