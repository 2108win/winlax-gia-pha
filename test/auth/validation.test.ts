import { describe, expect, it } from "vitest";
import { parseSetPasswordForm } from "@/lib/auth/validation";

describe("auth validation", () => {
  it("rejects a Google password setup when confirmation does not match", () => {
    const result = parseSetPasswordForm({
      password: "matkhau123",
      confirmPassword: "matkhau456",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.confirmPassword).toContain(
        "Mật khẩu xác nhận không khớp",
      );
    }
  });

  it("accepts matching passwords with at least 8 characters", () => {
    const result = parseSetPasswordForm({
      password: "matkhau123",
      confirmPassword: "matkhau123",
    });

    expect(result.success).toBe(true);
  });
});
