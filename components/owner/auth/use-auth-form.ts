"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, type FormEvent } from "react";
import type { FormState } from "@/lib/data/auth-actions";

/**
 * useActionState for auth forms, plus a client-side router.push when the action
 * returns `redirectTo`.
 *
 * Returns an onSubmit handler rather than a form action: React resets a form
 * after its `action` runs, which would clear the email after a wrong password.
 */
export function useAuthForm(action: (prev: FormState, form: FormData) => Promise<FormState>) {
  const router = useRouter();
  const [state, dispatch, pending] = useActionState<FormState, FormData>(async (prev, form) => {
    const next = await action(prev, form);
    if (next.redirectTo) router.push(next.redirectTo);
    return next;
  }, {});
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => dispatch(form));
  };
  return [state, onSubmit, pending] as const;
}
