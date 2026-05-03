import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/ui/app-toaster";

vi.mock("sonner", () => ({
  Toaster: (props: { position?: string; richColors?: boolean }) => (
    <div data-position={props.position} data-testid="sonner-toaster">
      {String(props.richColors)}
    </div>
  ),
}));

describe("AppToaster", () => {
  it("renders the Sonner toaster in the expected app position", () => {
    render(<AppToaster />);

    const toaster = screen.getByTestId("sonner-toaster");

    expect(toaster).toHaveAttribute("data-position", "top-right");
    expect(toaster).toHaveTextContent("true");
  });
});
