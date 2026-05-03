import Link from "next/link";
import { GoogleButton, LoginForm } from "@/components/auth/auth-forms";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

const authErrorMessages: Record<string, string> = {
  google:
    "Không thể bắt đầu đăng nhập Google. Kiểm tra Google provider trong Supabase.",
  oauth:
    "Đăng nhập Google chưa hoàn tất. Kiểm tra redirect URL và cấu hình provider.",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const error = (await searchParams).error;
  const errorMessage = error ? authErrorMessages[error] : undefined;

  return (
    <main className="bg-base-200 min-h-screen px-4 py-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-5xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-4">
          <div className="badge badge-primary badge-lg">Gia phả</div>
          <h1 className="max-w-xl text-4xl leading-tight font-semibold">
            Đăng nhập để quản lý cây gia phả của gia đình
          </h1>
          <p className="text-base-content/70 max-w-lg text-base">
            Lưu thông tin thành viên, quan hệ và quyền chia sẻ trong một không
            gian riêng cho gia đình.
          </p>
        </section>
        <section className="card bg-base-100 shadow-xl">
          <div className="card-body gap-5">
            <div>
              <h2 className="card-title text-2xl">Đăng nhập</h2>
              <p className="text-base-content/60 text-sm">
                Dùng email/mật khẩu hoặc tài khoản Google.
              </p>
            </div>
            {errorMessage ? (
              <div className="alert alert-error text-sm">{errorMessage}</div>
            ) : null}
            <LoginForm />
            <div className="divider my-0">hoặc</div>
            <GoogleButton />
            <p className="text-sm">
              Chưa có tài khoản?{" "}
              <Link className="link link-primary" href="/auth/sign-up">
                Đăng ký
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
