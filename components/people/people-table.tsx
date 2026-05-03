"use client";

import { GenderBadge } from "@/components/people/gender-badge";
import {
  ToastActionForm,
  ToastSubmitButton,
} from "@/components/ui/toast-action-form";
import { deletePersonAction } from "@/lib/family/actions";
import type { Person } from "@/lib/family/types";
import { ExternalLink, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export function PeopleTable({ people }: { people: Person[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return people;
    return people.filter((person) =>
      [person.full_name, person.other_names]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(normalized)),
    );
  }, [people, query]);

  return (
    <section className="border-base-300 bg-base-100 rounded-2xl border shadow-sm">
      <div className="border-base-300 flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold">Bộ lọc thành viên</h2>
            <span className="badge badge-neutral badge-sm">
              {filtered.length} người
            </span>
          </div>
          <p className="text-base-content/55 mt-1 text-sm">
            Tìm nhanh theo họ tên, tên khác và mở hồ sơ chi tiết.
          </p>
        </div>
        <label className="input input-bordered bg-base-200/60 flex w-full items-center gap-2 sm:max-w-sm">
          <Search className="text-base-content/45" size={18} />
          <input
            aria-label="Tìm theo tên"
            className="grow"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm theo họ tên hoặc tên khác"
            value={query}
          />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="table table-zebra">
          <thead>
            <tr className="text-base-content/60">
              <th>Họ tên</th>
              <th>Ngày sinh</th>
              <th>Quê quán</th>
              <th className="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((person) => (
              <tr className="hover" key={person.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="avatar placeholder">
                      <div className="bg-primary/10 text-primary ring-base-100 flex w-11 items-center justify-center rounded-2xl ring-2">
                        <span className="text-sm font-semibold">
                          {person.full_name.slice(0, 1).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium">
                          {person.full_name}
                        </span>
                        <GenderBadge gender={person.gender} />
                      </div>
                      {person.other_names ? (
                        <div className="text-base-content/60 truncate text-sm">
                          {person.other_names}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td>
                  <span className="text-base-content/75">
                    {person.birth_date ?? "Chưa có"}
                  </span>
                </td>
                <td>
                  <span className="text-base-content/75">
                    {person.hometown ?? "Chưa có"}
                  </span>
                </td>
                <td>
                  <div className="flex justify-end gap-2">
                    <Link
                      aria-label={`Mở ${person.full_name}`}
                      className="btn btn-square btn-ghost btn-sm rounded-xl"
                      href={`/people/${person.id}`}
                      title="Mở hồ sơ"
                    >
                      <ExternalLink size={16} />
                    </Link>
                    <ToastActionForm
                      action={deletePersonAction}
                      confirmMessage={`Xoá ${person.full_name} khỏi cây gia phả?`}
                      pendingMessage={`Đang xoá ${person.full_name}...`}
                    >
                      <input name="person_id" type="hidden" value={person.id} />
                      <ToastSubmitButton
                        aria-label={`Xoá ${person.full_name}`}
                        className="btn btn-square btn-error btn-outline btn-sm rounded-xl"
                        pendingLabel=""
                        title="Xoá người này"
                      >
                        <Trash2 size={16} />
                      </ToastSubmitButton>
                    </ToastActionForm>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td
                  className="text-base-content/60 py-8 text-center"
                  colSpan={4}
                >
                  Không tìm thấy người phù hợp.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
