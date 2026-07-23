"use client";

import {
  createFormErrorState,
  createSuccessFormState,
  createValidationErrorState,
} from "@/lib/forms/form-action-state";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import { authClient } from "@/lib/auth/client";
import { signInSchema } from "../../schemas/sign-in.schema";
import type { SignInInput } from "../../schemas/sign-in.schema";
import type { SignInState } from "../../types/form.types";

const signInAction = async (_: SignInState, formData: FormData): Promise<SignInState> => {

  const data = Object.fromEntries(formData);
  const parsed = signInSchema.safeParse(data);
  const values: Partial<SignInInput> = {
    email: String(data.email ?? ""),
    password: String(data.password ?? ""),
  };

  if (!parsed.success) {
    return createValidationErrorState(values, parsed.error);
  }

  try {
    const { error } = await authClient.signIn.email({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return createFormErrorState(values, extractErrorCode(error));
    }

    return createSuccessFormState(values);
  } catch (error: unknown) {
    return createFormErrorState(values, extractErrorCode(error));
  }
};

export { signInAction };
