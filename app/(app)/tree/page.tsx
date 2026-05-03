import { TreeView } from "@/components/tree/tree-view";
import {
  getPrimaryTree,
  listPeople,
  listRelationshipTypes,
  listRelationships,
} from "@/lib/family/queries";

export default async function TreePage() {
  const { tree } = await getPrimaryTree();
  const [people, rawRelationships, relationshipTypes] = await Promise.all([
    listPeople(tree.id),
    listRelationships(tree.id),
    listRelationshipTypes(tree.id),
  ]);

  const relationships = rawRelationships.map((relationship) => ({
    id: relationship.id,
    tree_id: relationship.tree_id,
    person_a_id: relationship.person_a_id,
    person_b_id: relationship.person_b_id,
    relationship_type_id: relationship.relationship_type_id,
    relationship_code: relationship.relationship_types?.code ?? "custom",
    relationship_label: relationship.relationship_types?.label_vi ?? "Quan hệ",
    notes: relationship.notes,
  }));

  return (
    <div className="space-y-6">
      <div className="border-base-300 bg-base-100 rounded-2xl border p-5 shadow-sm">
        <p className="text-base-content/55 text-xs font-semibold tracking-wide uppercase">
          Phả hệ trực quan
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Cây gia phả</h1>
        <p className="text-base-content/65 mt-1 text-sm">
          Khám phá quan hệ gia đình trên một canvas rộng, rõ thế hệ và dễ thao
          tác.
        </p>
      </div>
      <TreeView
        people={people}
        relationshipTypes={relationshipTypes}
        relationships={relationships}
      />
    </div>
  );
}
