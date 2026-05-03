import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  initialToastActionState,
  type ToastActionState,
} from "@/lib/actions/toast-state";
import { ToastActionForm } from "@/components/ui/toast-action-form";

const { toastMock } = vi.hoisted(() => ({
  toastMock: {
    error: vi.fn(),
    loading: vi.fn(() => "toast-id"),
    success: vi.fn(),
  },
}));

vi.mock("sonner", () => ({
  toast: toastMock,
}));

describe("ToastActionForm", () => {
  it("shows loading and success toasts around a server action", async () => {
    const action = vi.fn(
      async (): Promise<ToastActionState> => ({
        message: "Đã lưu thay đổi",
        status: "success",
      }),
    );

    render(
      <ToastActionForm
        action={action}
        pendingMessage="Đang lưu..."
        className="space-y-2"
        initialState={initialToastActionState}
      >
        <button type="submit">Lưu</button>
      </ToastActionForm>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => {
      expect(toastMock.loading).toHaveBeenCalledWith("Đang lưu...");
    });
    await waitFor(() => {
      expect(toastMock.success).toHaveBeenCalledWith("Đã lưu thay đổi", {
        id: "toast-id",
      });
    });
  });

  it("shows an error toast when the server action returns an error state", async () => {
    const action = vi.fn(
      async (): Promise<ToastActionState> => ({
        message: "Không thể lưu",
        status: "error",
      }),
    );

    render(
      <ToastActionForm
        action={action}
        pendingMessage="Đang xử lý..."
        initialState={initialToastActionState}
      >
        <button type="submit">Thử lại</button>
      </ToastActionForm>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));

    await waitFor(() => {
      expect(toastMock.error).toHaveBeenCalledWith("Không thể lưu", {
        id: "toast-id",
      });
    });
  });
});
