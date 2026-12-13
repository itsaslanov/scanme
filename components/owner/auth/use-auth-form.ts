"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import type { FormState } from "@/lib/data/auth-actions";

/** useActionState for auth forms, plus a client-side router.push when the action returns `redirectTo`. */
export function useAuthForm(action: (prev: FormState, form: FormData) => Promise<FormState>) {
  const router = useRouter();
  return useActionState<FormState, FormData>(async (prev, form) => {
    const state = await action(prev, form);
    if (state.redirectTo) router.push(state.redirectTo);
    return state;
  }, {});
}
