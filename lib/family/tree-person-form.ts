import type { Person } from "@/lib/family/types";
import { normalizeGender } from "@/lib/family/gender";

export type TreePersonAddMode =
  | "parent"
  | "child"
  | "spouse"
  | "sibling"
  | "root";

type TreePersonFormValues = {
  full_name: string;
  other_names?: string | null;
  gender?: string | null;
  birth_date?: string | null;
  death_date?: string | null;
  notes?: string | null;
  hometown?: string | null;
  address?: string | null;
  occupation?: string | null;
  short_bio?: string | null;
  photo_url?: string | null;
  relationship_code?: string | null;
};

type BuildTreePersonMutationInput = {
  treeId: string;
  selectedPersonId: string;
  newPersonId: string;
  relationshipTypeId: string | null;
  mode: TreePersonAddMode;
  form: TreePersonFormValues;
};

function emptyToNull(value: string | null | undefined) {
  const trimmed = String(value ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function getDefaultTreeSelection(
  people: Pick<Person, "id">[],
  selectedPersonId: string,
) {
  if (people.some((person) => person.id === selectedPersonId)) {
    return selectedPersonId;
  }

  return people[0]?.id ?? "";
}

export function buildTreePersonMutation({
  treeId,
  selectedPersonId,
  newPersonId,
  relationshipTypeId,
  mode,
  form,
}: BuildTreePersonMutationInput) {
  const person = {
    id: newPersonId,
    tree_id: treeId,
    full_name: form.full_name.trim(),
    other_names: emptyToNull(form.other_names),
    gender: normalizeGender(form.gender),
    birth_date: emptyToNull(form.birth_date),
    death_date: emptyToNull(form.death_date),
    notes: emptyToNull(form.notes),
    hometown: emptyToNull(form.hometown),
    address: emptyToNull(form.address),
    occupation: emptyToNull(form.occupation),
    short_bio: emptyToNull(form.short_bio),
    photo_url: emptyToNull(form.photo_url),
  };

  if (mode === "root" || !selectedPersonId || !relationshipTypeId) {
    return { person, relationship: null };
  }

  const relationship = {
    tree_id: treeId,
    person_a_id:
      mode === "parent" || mode === "spouse" ? newPersonId : selectedPersonId,
    person_b_id:
      mode === "parent" || mode === "spouse" ? selectedPersonId : newPersonId,
    relationship_type_id: relationshipTypeId,
  };

  return { person, relationship };
}
