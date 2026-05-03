import { ImportPanel } from "@/components/import/import-panel";

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <div className="border-base-300 bg-base-100 rounded-2xl border p-5 shadow-sm">
        <p className="text-base-content/55 text-xs font-semibold tracking-wide uppercase">
          Nhập dữ liệu
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Import CSV/Excel</h1>
        <p className="text-base-content/65 mt-1 text-sm">
          File có thể chỉ gồm danh sách người hoặc thêm cột father, mother,
          spouse để nối quan hệ.
        </p>
      </div>
      <ImportPanel />
    </div>
  );
}
