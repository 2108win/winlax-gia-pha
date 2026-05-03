import { notFound } from "next/navigation";
import { TreeView } from "@/components/tree/tree-view";
import { getSharedTreeByToken } from "@/lib/family/queries";

export default async function SharedTreePage(
  props: PageProps<"/share/[token]">,
) {
  const { token } = await props.params;
  const snapshot = await getSharedTreeByToken(token);

  if (!snapshot) {
    notFound();
  }

  const relationships = snapshot.relationships.map((relationship) => ({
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
    <main className="bg-base-200 min-h-screen p-4 lg:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <h1 className="text-2xl font-semibold">{snapshot.tree.name}</h1>
        <TreeView
          canEdit={false}
          people={snapshot.people}
          relationships={relationships}
        />
      </div>
    </main>
  );
}
