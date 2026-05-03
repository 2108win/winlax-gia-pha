import Link from "next/link";

type DashboardViewProps = {
  peopleCount: number;
  relationshipCount: number;
  recentPeople: Array<{ id: string; full_name: string; updated_at: string }>;
  visibility: string;
};

export function DashboardView({
  peopleCount,
  relationshipCount,
  recentPeople,
  visibility,
}: DashboardViewProps) {
  const visibilityLabel =
    {
      private: "Riêng tư",
      link: "Ai có link",
      public: "Công khai",
    }[visibility] ?? visibility;

  return (
    <div className="space-y-6">
      <div className="border-base-300 bg-base-100 rounded-2xl border p-5 shadow-sm">
        <p className="text-base-content/55 text-xs font-semibold tracking-wide uppercase">
          Tổng quan
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Tổng quan gia phả</h1>
        <p className="text-base-content/65 mt-1 text-sm">
          Quản lý thành viên, quan hệ và quyền chia sẻ trong một workspace.
        </p>
      </div>

      <section className="stats stats-vertical border-base-300 bg-base-100 w-full rounded-2xl border shadow-sm lg:stats-horizontal">
        <div className="stat">
          <div className="stat-title">Số người</div>
          <div className="stat-value">{peopleCount}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Quan hệ</div>
          <div className="stat-value">{relationshipCount}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Chia sẻ</div>
          <div className="stat-value text-lg">{visibilityLabel}</div>
        </div>
      </section>

      <section className="flex flex-wrap gap-3">
        <Link className="btn btn-primary rounded-xl" href="/people">
          Quản lý danh sách
        </Link>
        <Link className="btn rounded-xl" href="/tree">
          Xem cây
        </Link>
        <Link className="btn rounded-xl" href="/import">
          Import CSV/Excel
        </Link>
      </section>

      <section className="border-base-300 bg-base-100 rounded-2xl border p-4 shadow-sm">
        <h2 className="font-semibold">Cập nhật gần đây</h2>
        <ul className="divide-base-200 mt-3 divide-y">
          {recentPeople.map((person) => (
            <li key={person.id} className="py-2">
              <Link className="link" href={`/people/${person.id}`}>
                {person.full_name}
              </Link>
            </li>
          ))}
          {recentPeople.length === 0 ? (
            <li className="text-base-content/60 py-2 text-sm">
              Chưa có dữ liệu
            </li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
