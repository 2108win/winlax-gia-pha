import { GenderBadge } from "@/components/people/gender-badge";
import { PersonForm } from "@/components/people/person-form";
import { RelationshipEditor } from "@/components/relationships/relationship-editor";
import {
  getPerson,
  getPrimaryTree,
  listPeople,
  listRelationshipTypes,
  listRelationships,
} from "@/lib/family/queries";

export default async function PersonDetailPage(
  props: PageProps<"/people/[id]">,
) {
  const { id } = await props.params;
  const { tree } = await getPrimaryTree();
  const [person, people, relationships, relationshipTypes] = await Promise.all([
    getPerson(tree.id, id),
    listPeople(tree.id),
    listRelationships(tree.id),
    listRelationshipTypes(tree.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{person.full_name}</h1>
        <GenderBadge compact={false} gender={person.gender} />
      </div>
      <PersonForm person={person} />
      <RelationshipEditor
        currentPersonId={id}
        people={people}
        relationshipTypes={relationshipTypes}
        relationships={relationships}
      />
    </div>
  );
}
