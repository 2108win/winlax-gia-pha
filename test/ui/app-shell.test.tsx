import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/app/app-shell";

vi.mock("@/lib/auth/actions", () => ({
  signOutAction: vi.fn(),
}));

describe("AppShell", () => {
  it("renders the modern studio shell navigation", () => {
    render(
      <AppShell>
        <div>Page content</div>
      </AppShell>,
    );

    expect(screen.getByText("Gia phả Studio")).toBeInTheDocument();
    expect(screen.getByText("Không gian quản lý gia đình")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Cây gia phả/ })).toHaveAttribute(
      "href",
      "/tree",
    );
    expect(screen.getByText("Page content")).toBeInTheDocument();
  });
});
