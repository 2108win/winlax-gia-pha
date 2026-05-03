"use client";

import {
  CircleUserRound,
  LockKeyhole,
  LogIn,
  Mail,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { useActionState } from "react";
import {
  setPasswordAction,
  signInAction,
  signInWithGoogleAction,
  signUpAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const initialState: AuthActionState = {};

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="text-error text-sm">{messages[0]}</p>;
}

export function LoginForm() {
  const [state, action, pending] = useActionState(signInAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <label className="form-control">
        <span className="label-text">Email</span>
        <label className="input w-full">
          <Mail size={18} />
          <input
            name="email"
            placeholder="ban@example.com"
            required
            type="email"
          />
        </label>
        <FieldError messages={state.errors?.email} />
      </label>
      <label className="form-control">
        <span className="label-text">Mật khẩu</span>
        <label className="input w-full">
          <LockKeyhole size={18} />
          <input name="password" required type="password" />
        </label>
        <FieldError messages={state.errors?.password} />
      </label>
      {state.message ? (
        <div className="alert alert-error text-sm">{state.message}</div>
      ) : null}
      <button
        className="btn btn-primary w-full"
        disabled={pending}
        type="submit"
      >
        <LogIn size={18} />
        Đăng nhập
      </button>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUpAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <label className="form-control">
        <span className="label-text">Email</span>
        <label className="input w-full">
          <Mail size={18} />
          <input
            name="email"
            placeholder="ban@example.com"
            required
            type="email"
          />
        </label>
        <FieldError messages={state.errors?.email} />
      </label>
      <label className="form-control">
        <span className="label-text">Mật khẩu</span>
        <label className="input w-full">
          <LockKeyhole size={18} />
          <input minLength={8} name="password" required type="password" />
        </label>
        <FieldError messages={state.errors?.password} />
      </label>
      {state.message ? (
        <div className="alert alert-error text-sm">{state.message}</div>
      ) : null}
      <button
        className="btn btn-primary w-full"
        disabled={pending}
        type="submit"
      >
        <UserPlus size={18} />
        Tạo tài khoản
      </button>
    </form>
  );
}

export function GoogleButton() {
  return (
    <form action={signInWithGoogleAction}>
      <button className="btn btn-outline w-full" type="submit">
        <CircleUserRound size={18} />
        Tiếp tục với Google
      </button>
    </form>
  );
}

export function SetPasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(
    setPasswordAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-4">
      <div className="alert bg-base-200 text-sm">
        <Mail size={18} />
        <span>{email}</span>
      </div>
      <label className="form-control">
        <span className="label-text">Mật khẩu mới</span>
        <label className="input w-full">
          <LockKeyhole size={18} />
          <input minLength={8} name="password" required type="password" />
        </label>
        <FieldError messages={state.errors?.password} />
      </label>
      <label className="form-control">
        <span className="label-text">Xác nhận mật khẩu</span>
        <label className="input w-full">
          <LockKeyhole size={18} />
          <input
            minLength={8}
            name="confirmPassword"
            required
            type="password"
          />
        </label>
        <FieldError messages={state.errors?.confirmPassword} />
      </label>
      {state.message ? (
        <div className="alert alert-error text-sm">{state.message}</div>
      ) : null}
      <button
        className="btn btn-primary w-full"
        disabled={pending}
        type="submit"
      >
        <ShieldCheck size={18} />
        Lưu mật khẩu
      </button>
    </form>
  );
}
