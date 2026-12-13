"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { adminSignIn } from "@/lib/data/admin-actions";
import { paths } from "@/lib/paths";
import { AuthCard } from "./auth-card";

/** A · Admin sign in (super-admin.md → A). */
export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () =>
    startTransition(async () => {
      setError(null);
      const r = await adminSignIn(email, password);
      if (!r.ok) return setError(r.error);
      router.push(paths.admin.verify);
    });

  return (
    <AuthCard
      footer={
        <>
          All admin actions are logged. &nbsp;·&nbsp; Not an admin?{" "}
          {/* Another app (different root layout): Next does a full load either way. */}
          <a href={paths.owner.login} className="hover:text-white">
            Go to owner sign in
          </a>
        </>
      }
    >
      <h1 className="text-h1 text-ink">Admin sign in</h1>
      <p className="mt-1.5 text-sm font-medium text-muted">For the Oaziz Menu team only.</p>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            icon={Mail}
            placeholder="name@oaziz.kr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            invalid={!!error}
          />
        </Field>
        <Field label="Password" htmlFor="password" error={error}>
          <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!error} />
        </Field>
        <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending}>
          Continue
        </Button>
      </form>
      <p className="mt-4 flex h-10 items-center gap-2 rounded-input bg-success-soft px-3.5 text-xs font-medium whitespace-nowrap text-success">
        <ShieldCheck size={16} strokeWidth={2} className="shrink-0" aria-hidden />
        Next step: 6-digit code from your authenticator app
      </p>
      <Link href={paths.admin.verify} className="sr-only">
        Have a code already?
      </Link>
    </AuthCard>
  );
}
