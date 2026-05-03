import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PeopleTable } from "@/components/people/people-table";
import type { Person } from "@/lib/family/types";

vi.mock("@/lib/family/actions", () => ({
  deletePersonAction: vi.fn(),
}));

const people: Person[] = [
  {
    id: "person-1",
    tree_id: "tree-1",
    full_name: "Nguyễn Văn A",
    other_names: null,
    gender: "Nam",
    birth_date: "1970-01-01",
    death_date: null,
    notes: null,
    hometown: "Hà Nội",
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  },
  {
    id: "person-2",
    tree_id: "tree-1",
    full_name: "Trần Thị B",
    other_names: null,
    gender: "Nữ",
    birth_date: null,
    death_date: null,
    notes: null,
    hometown: null,
    address: null,
    occupation: null,
    short_bio: null,
    photo_url: null,
  },
];

describe("PeopleTable", () => {
  it("shows gender badges next to names", () => {
    render(<PeopleTable people={people} />);

    expect(screen.getByText("Bộ lọc thành viên")).toBeInTheDocument();
    expect(screen.getByText("2 người")).toBeInTheDocument();
    expect(screen.getByLabelText("Giới tính: Nam")).toBeInTheDocument();
    expect(screen.getByLabelText("Giới tính: Nữ")).toBeInTheDocument();
  });

  it("shows a delete action for each person", () => {
    render(<PeopleTable people={people} />);

    expect(
      screen.getByRole("button", { name: "Xoá Nguyễn Văn A" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Xoá Trần Thị B" }),
    ).toBeInTheDocument();
  });
});
