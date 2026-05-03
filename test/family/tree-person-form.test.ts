import { describe, expect, it } from "vitest";
import {
  buildTreePersonMutation,
  getDefaultTreeSelection,
} from "@/lib/family/tree-person-form";
import type { Person } from "@/lib/family/types";

const people: Person[] = [
  {
    id: "p1",
    tree_id: "tree-1",
    full_name: "Nguyễn Văn A",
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
    id: "p2",
    tree_id: "tree-1",
    full_name: "Trần Thị B",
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

describe("tree person form helpers", () => {
  it("keeps the current selected person when it still exists", () => {
    expect(getDefaultTreeSelection(people, "p2")).toBe("p2");
  });

  it("falls back to the first person when selection is empty or stale", () => {
    expect(getDefaultTreeSelection(people, "")).toBe("p1");
    expect(getDefaultTreeSelection(people, "missing")).toBe("p1");
    expect(getDefaultTreeSelection([], "missing")).toBe("");
  });

  it("builds a parent relationship from the new person to the selected child", () => {
    const mutation = buildTreePersonMutation({
      treeId: "tree-1",
      selectedPersonId: "child-1",
      newPersonId: "new-parent",
      relationshipTypeId: "father-type",
      mode: "parent",
      form: {
        full_name: "Nguyễn Văn Cha",
        gender: "Nam",
        relationship_code: "father",
      },
    });

    expect(mutation.person).toMatchObject({
      id: "new-parent",
      tree_id: "tree-1",
      full_name: "Nguyễn Văn Cha",
      gender: "Nam",
    });
    expect(mutation.relationship).toMatchObject({
      tree_id: "tree-1",
      person_a_id: "new-parent",
      person_b_id: "child-1",
      relationship_type_id: "father-type",
    });
  });

  it("builds a child relationship from the selected parent to the new child", () => {
    const mutation = buildTreePersonMutation({
      treeId: "tree-1",
      selectedPersonId: "parent-1",
      newPersonId: "new-child",
      relationshipTypeId: "child-type",
      mode: "child",
      form: {
        full_name: "Nguyễn Văn Con",
        relationship_code: "child",
      },
    });

    expect(mutation.relationship).toMatchObject({
      person_a_id: "parent-1",
      person_b_id: "new-child",
      relationship_type_id: "child-type",
    });
  });

  it("builds a sibling relationship from the selected person to the new sibling", () => {
    const mutation = buildTreePersonMutation({
      treeId: "tree-1",
      selectedPersonId: "selected-person",
      newPersonId: "new-sibling",
      relationshipTypeId: "sibling-type",
      mode: "sibling",
      form: {
        full_name: "Nguyễn Văn Em",
        relationship_code: "sibling",
      },
    });

    expect(mutation.relationship).toMatchObject({
      person_a_id: "selected-person",
      person_b_id: "new-sibling",
      relationship_type_id: "sibling-type",
    });
  });

  it("does not build a relationship for the first root person", () => {
    const mutation = buildTreePersonMutation({
      treeId: "tree-1",
      selectedPersonId: "p1",
      newPersonId: "new-root",
      relationshipTypeId: null,
      mode: "root",
      form: {
        full_name: "Người mới",
        relationship_code: "",
      },
    });

    expect(mutation.relationship).toBeNull();
  });
});
