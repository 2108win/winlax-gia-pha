import { describe, expect, it } from "vitest";
import {
  buildExistingRelationshipMutation,
  getExistingPersonSuggestions,
} from "@/lib/family/tree-relationship-suggestions";
import type { Person, Relationship } from "@/lib/family/types";

function person(
  id: string,
  fullName: string,
  birthDate: string | null,
): Person {
  return {
    id,
    tree_id: "tree-1",
    full_name: fullName,
    other_names: null,
    gender: null,
    birth_date: birthDate,
    death_date: null,
    notes: null,
    hometown: null,
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  };
}

const people = [
  person("selected", "Nguyễn Văn Con", "2000-01-01"),
  person("older", "Nguyễn Văn Cha", "1970-01-01"),
  person("younger", "Nguyễn Văn Cháu", "2020-01-01"),
  person("same-age", "Trần Thị Bạn", "1999-01-01"),
];

const relationships: Relationship[] = [
  {
    id: "r1",
    tree_id: "tree-1",
    person_a_id: "older",
    person_b_id: "selected",
    relationship_type_id: "father",
    relationship_code: "father",
    relationship_label: "Cha",
    notes: null,
  },
];

const closeSibling = person("close-sibling", "Nguyễn Văn Anh", "2001-01-01");

describe("tree relationship suggestions", () => {
  it("suggests older available people first for parent mode and excludes existing parents", () => {
    const suggestions = getExistingPersonSuggestions({
      mode: "parent",
      selectedPersonId: "selected",
      people,
      relationships,
    });

    expect(suggestions.map((suggestion) => suggestion.person.id)).toEqual([
      "same-age",
      "younger",
    ]);
    expect(
      suggestions.find((suggestion) => suggestion.person.id === "older"),
    ).toBeUndefined();
  });

  it("suggests younger available people first for child mode", () => {
    const suggestions = getExistingPersonSuggestions({
      mode: "child",
      selectedPersonId: "selected",
      people,
      relationships,
    });

    expect(suggestions[0]).toMatchObject({
      person: expect.objectContaining({ id: "younger" }),
      isSuggested: true,
    });
  });

  it("suggests close-age non direct relatives first for spouse mode", () => {
    const suggestions = getExistingPersonSuggestions({
      mode: "spouse",
      selectedPersonId: "selected",
      people,
      relationships,
    });

    expect(suggestions[0]).toMatchObject({
      person: expect.objectContaining({ id: "same-age" }),
      isSuggested: true,
    });
    expect(
      suggestions.find((suggestion) => suggestion.person.id === "older"),
    ).toBeUndefined();
  });

  it("suggests close-age non direct relatives first for sibling mode", () => {
    const suggestions = getExistingPersonSuggestions({
      mode: "sibling",
      selectedPersonId: "selected",
      people: [...people, closeSibling],
      relationships,
    });

    expect(suggestions[0]).toMatchObject({
      person: expect.objectContaining({ id: "close-sibling" }),
      isSuggested: true,
      reason: "Tuổi gần nhau",
    });
    expect(
      suggestions.find((suggestion) => suggestion.person.id === "older"),
    ).toBeUndefined();
  });

  it("builds a parent relationship from existing person to selected person", () => {
    const relationship = buildExistingRelationshipMutation({
      treeId: "tree-1",
      selectedPersonId: "selected",
      existingPersonId: "existing-parent",
      relationshipTypeId: "type-father",
      relationshipCode: "father",
      mode: "parent",
    });

    expect(relationship).toMatchObject({
      tree_id: "tree-1",
      person_a_id: "existing-parent",
      person_b_id: "selected",
      relationship_type_id: "type-father",
      relationship_code: "father",
    });
  });

  it("builds a child relationship from selected person to existing person", () => {
    const relationship = buildExistingRelationshipMutation({
      treeId: "tree-1",
      selectedPersonId: "selected",
      existingPersonId: "existing-child",
      relationshipTypeId: "type-child",
      relationshipCode: "child",
      mode: "child",
    });

    expect(relationship).toMatchObject({
      person_a_id: "selected",
      person_b_id: "existing-child",
      relationship_type_id: "type-child",
      relationship_code: "child",
    });
  });

  it("builds a sibling relationship from selected person to existing person", () => {
    const relationship = buildExistingRelationshipMutation({
      treeId: "tree-1",
      selectedPersonId: "selected",
      existingPersonId: "existing-sibling",
      relationshipTypeId: "type-sibling",
      relationshipCode: "sibling",
      mode: "sibling",
    });

    expect(relationship).toMatchObject({
      person_a_id: "selected",
      person_b_id: "existing-sibling",
      relationship_type_id: "type-sibling",
      relationship_code: "sibling",
    });
  });
});
