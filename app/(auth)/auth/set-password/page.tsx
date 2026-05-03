import { SetPasswordForm } from "@/components/auth/auth-forms";
import { requireUser } from "@/lib/auth/session";

export default async function SetPasswordPage() {
  const user = await requireUser();

  return (
    <main className="bg-base-200 min-h-screen px-4 py-8">
      <section className="card bg-base-100 mx-auto min-h-[calc(100vh-4rem)] max-w-md justify-center shadow-xl">
        <div className="card-body gap-5">
          <div>
            <div className="badge badge-primary mb-3">Google</div>
            <h1 className="card-title text-2xl">Đặt mật khẩu ứng dụng</h1>
            <p className="text-base-content/60 text-sm">
              Mật khẩu này chỉ dùng cho ứng dụng, không phải mật khẩu Google.
            </p>
          </div>
          <SetPasswordForm email={user.email ?? "Email chưa xác định"} />
        </div>
      </section>
    </main>
  );
}
