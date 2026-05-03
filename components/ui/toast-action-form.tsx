"use client";

import {
  useActionState,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import {
  initialToastActionState,
  type ToastActionState,
} from "@/lib/actions/toast-state";

type ToastAction = (
  state: ToastActionState,
  formData: FormData,
) => Promise<ToastActionState>;

type ToastActionFormProps = {
  action: ToastAction;
  children: ReactNode;
  className?: string;
  confirmMessage?: string;
  initialState?: ToastActionState;
  pendingMessage: string;
};

export function ToastActionForm({
  action,
  children,
  className,
  confirmMessage,
  initialState = initialToastActionState,
  pendingMessage,
}: ToastActionFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const toastIdRef = useRef<string | number | null>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    if (!pending) return;

    submittedRef.current = true;
    toastIdRef.current = toast.loading(pendingMessage);
  }, [pending, pendingMessage]);

  useEffect(() => {
    if (!submittedRef.current || pending || state.status === "idle") return;

    const toastOptions =
      toastIdRef.current === null ? undefined : { id: toastIdRef.current };
    const message = state.message ?? "Đã xử lý xong";

    if (state.status === "success") {
      toast.success(message, toastOptions);
    } else {
      toast.error(message, toastOptions);
    }

    toastIdRef.current = null;
  }, [pending, state]);

  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      {children}
    </form>
  );
}

export function ToastSubmitButton({
  children,
  className,
  pendingLabel,
  ...buttonProps
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      {...buttonProps}
      className={className}
      disabled={pending || buttonProps.disabled}
      type="submit"
    >
      {pending ? <span className="loading loading-spinner loading-sm" /> : null}
      {pending ? (pendingLabel ?? children) : children}
    </button>
  );
}
