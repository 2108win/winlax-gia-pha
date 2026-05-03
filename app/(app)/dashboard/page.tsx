import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getDashboardStats, getPrimaryTree } from "@/lib/family/queries";

export default async function DashboardPage() {
  const { tree } = await getPrimaryTree();
  const stats = await getDashboardStats(tree.id);

  return (
    <DashboardView
      peopleCount={stats.peopleCount}
      relationshipCount={stats.relationshipCount}
      recentPeople={stats.recentPeople}
      visibility={tree.visibility}
    />
  );
}
