import { PersonForm } from "@/components/people/person-form";
import { PeopleTable } from "@/components/people/people-table";
import { getPrimaryTree, listPeople } from "@/lib/family/queries";

export default async function PeoplePage() {
  const { tree } = await getPrimaryTree();
  const people = await listPeople(tree.id);

  return (
    <div className="space-y-6">
      <div className="border-base-300 bg-base-100 rounded-2xl border p-5 shadow-sm">
        <p className="text-base-content/55 text-xs font-semibold tracking-wide uppercase">
          Thành viên
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Danh sách thành viên</h1>
        <p className="text-base-content/65 mt-1 text-sm">
          Thêm, tìm kiếm và cập nhật thông tin từng người.
        </p>
      </div>
      <PersonForm />
      <PeopleTable people={people} />
    </div>
  );
}
