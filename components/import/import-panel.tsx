"use client";

import { useState } from "react";
import {
  ToastActionForm,
  ToastSubmitButton,
} from "@/components/ui/toast-action-form";
import { persistImportAction } from "@/lib/import/actions";
import {
  normalizeImportRows,
  type ImportNormalizationResult,
} from "@/lib/import/normalize";
import { parseImportFile } from "@/lib/import/parse";

export function ImportPanel() {
  const [result, setResult] = useState<ImportNormalizationResult | null>(null);

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const rows = await parseImportFile(file);
    setResult(normalizeImportRows(rows));
  }

  return (
    <section className="border-base-300 bg-base-100 space-y-4 rounded-2xl border p-4 shadow-sm">
      <input
        accept=".csv,.xlsx,.xls"
        className="file-input file-input-bordered w-full"
        onChange={onFileChange}
        type="file"
      />
      {result ? (
        <div className="grid gap-3 md:grid-cols-3">
          <div className="stat bg-base-200 rounded-2xl">
            <div className="stat-title">Người hợp lệ</div>
            <div className="stat-value">{result.people.length}</div>
          </div>
          <div className="stat bg-base-200 rounded-2xl">
            <div className="stat-title">Quan hệ</div>
            <div className="stat-value">{result.relationships.length}</div>
          </div>
          <div className="stat bg-base-200 rounded-2xl">
            <div className="stat-title">Lỗi</div>
            <div className="stat-value">{result.errors.length}</div>
          </div>
        </div>
      ) : null}
      {result?.errors.length ? (
        <ul className="border-error/30 text-error rounded-2xl border p-3 text-sm">
          {result.errors.map((error, index) => (
            <li key={`${error.row}-${index}`}>
              Dòng {error.row}: {error.message}
            </li>
          ))}
        </ul>
      ) : null}
      {result && result.errors.length === 0 ? (
        <ToastActionForm
          action={persistImportAction}
          pendingMessage="Đang lưu dữ liệu import..."
        >
          <input name="payload" type="hidden" value={JSON.stringify(result)} />
          <ToastSubmitButton
            className="btn btn-primary rounded-xl"
            pendingLabel="Đang lưu..."
          >
            Lưu vào gia phả
          </ToastSubmitButton>
        </ToastActionForm>
      ) : null}
    </section>
  );
}
