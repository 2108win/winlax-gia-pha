import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PersonForm } from "@/components/people/person-form";

vi.mock("@/lib/family/actions", () => ({
  createPersonAction: vi.fn(),
  updatePersonAction: vi.fn(),
}));

describe("PersonForm", () => {
  it("uses a three-option gender select instead of free text", () => {
    render(<PersonForm />);

    const gender = screen.getByRole("combobox", { name: "Giới tính" });

    expect(gender).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Nam" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Nữ" })).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Không xác định" }),
    ).toBeInTheDocument();
  });

  it("renders form sections for a clearer data-entry layout", () => {
    render(<PersonForm />);

    expect(screen.getByText("Thông tin cơ bản")).toBeInTheDocument();
    expect(screen.getByText("Mốc thời gian")).toBeInTheDocument();
    expect(screen.getByText("Thông tin thêm")).toBeInTheDocument();
  });
});
