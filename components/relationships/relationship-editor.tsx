"use client";

import {
  ToastActionForm,
  ToastSubmitButton,
} from "@/components/ui/toast-action-form";
import { createRelationshipAction } from "@/lib/family/actions";
import type { Person } from "@/lib/family/types";

type RelationshipEditorProps = {
  currentPersonId: string;
  people: Person[];
  relationshipTypes: Array<{ id: string; code: string; label_vi: string }>;
  relationships: Array<{
    id: string;
    person_a_id: string;
    person_b_id: string;
    relationship_types: { code: string; label_vi: string } | null;
  }>;
};

export function RelationshipEditor({
  currentPersonId,
  people,
  relationshipTypes,
  relationships,
}: RelationshipEditorProps) {
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const visibleRelationships = relationships.filter(
    (relationship) =>
      relationship.person_a_id === currentPersonId ||
      relationship.person_b_id === currentPersonId,
  );
  const action = createRelationshipAction.bind(null, currentPersonId);

  return (
    <section className="bg-base-100 space-y-4 rounded-lg p-4 shadow-sm">
      <h2 className="text-lg font-medium">Quan hệ</h2>
      <ToastActionForm
        action={action}
        className="grid gap-3 md:grid-cols-[1fr_1fr_auto]"
        pendingMessage="Đang thêm quan hệ..."
      >
        <select
          className="select select-bordered"
          name="other_person_id"
          required
        >
          <option value="">Chọn người liên quan</option>
          {people
            .filter((person) => person.id !== currentPersonId)
            .map((person) => (
              <option key={person.id} value={person.id}>
                {person.full_name}
              </option>
            ))}
        </select>
        <select
          className="select select-bordered"
          name="relationship_type_id"
          required
        >
          <option value="">Loại quan hệ</option>
          {relationshipTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label_vi}
            </option>
          ))}
        </select>
        <ToastSubmitButton
          className="btn btn-primary"
          pendingLabel="Đang thêm..."
        >
          Thêm
        </ToastSubmitButton>
      </ToastActionForm>
      <ul className="space-y-2">
        {visibleRelationships.map((relationship) => {
          const otherId =
            relationship.person_a_id === currentPersonId
              ? relationship.person_b_id
              : relationship.person_a_id;
          const otherPerson = peopleById.get(otherId);
          return (
            <li
              className="border-base-300 rounded border p-3"
              key={relationship.id}
            >
              <span className="font-medium">
                {relationship.relationship_types?.label_vi ?? "Quan hệ"}
              </span>
              <span className="ml-1">
                {otherPerson?.full_name ?? "Không rõ"}
              </span>
            </li>
          );
        })}
        {visibleRelationships.length === 0 ? (
          <li className="text-base-content/60 text-sm">Chưa có quan hệ</li>
        ) : null}
      </ul>
    </section>
  );
}
