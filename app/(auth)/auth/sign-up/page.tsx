import Link from "next/link";
import { GoogleButton, SignUpForm } from "@/components/auth/auth-forms";

export default function SignUpPage() {
  return (
    <main className="bg-base-200 min-h-screen px-4 py-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-5xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-4">
          <div className="badge badge-primary badge-lg">Gia phả</div>
          <h1 className="max-w-xl text-4xl leading-tight font-semibold">
            Tạo tài khoản để bắt đầu cây gia phả đầu tiên
          </h1>
          <p className="text-base-content/70 max-w-lg text-base">
            Tài khoản Google đăng nhập lần đầu sẽ được yêu cầu đặt mật khẩu
            riêng cho ứng dụng.
          </p>
        </section>
        <section className="card bg-base-100 shadow-xl">
          <div className="card-body gap-5">
            <div>
              <h2 className="card-title text-2xl">Tạo tài khoản</h2>
              <p className="text-base-content/60 text-sm">
                Có thể dùng email/mật khẩu hoặc Google.
              </p>
            </div>
            <SignUpForm />
            <div className="divider my-0">hoặc</div>
            <GoogleButton />
            <p className="text-sm">
              Đã có tài khoản?{" "}
              <Link className="link link-primary" href="/auth/login">
                Đăng nhập
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
