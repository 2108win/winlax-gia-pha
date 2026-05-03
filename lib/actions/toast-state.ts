import { z } from "zod";

export type ToastActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export const initialToastActionState: ToastActionState = {
  status: "idle",
};

export function actionSuccess(message: string): ToastActionState {
  return { status: "success", message };
}

export function actionFailure(
  error: unknown,
  fallbackMessage: string,
): ToastActionState {
  if (error instanceof z.ZodError) {
    return {
      status: "error",
      message: error.issues[0]?.message ?? fallbackMessage,
    };
  }

  if (error instanceof Error) {
    return {
      status: "error",
      message: error.message || fallbackMessage,
    };
  }

  return {
    status: "error",
    message: fallbackMessage,
  };
}
