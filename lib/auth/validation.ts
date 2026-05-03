import { z } from "zod";

export const emailPasswordSchema = z.object({
  email: z.email("Email không hợp lệ"),
  password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
});

export const setPasswordSchema = z
  .object({
    password: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .superRefine((value, context) => {
    if (value.password !== value.confirmPassword) {
      context.addIssue({
        code: "custom",
        message: "Mật khẩu xác nhận không khớp",
        path: ["confirmPassword"],
      });
    }
  });

export function parseSetPasswordForm(input: {
  password: FormDataEntryValue | string | null;
  confirmPassword: FormDataEntryValue | string | null;
}) {
  return setPasswordSchema.safeParse({
    password: String(input.password ?? ""),
    confirmPassword: String(input.confirmPassword ?? ""),
  });
}
