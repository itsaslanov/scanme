"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/field";
import { adminVerifyCode } from "@/lib/data/admin-actions";
import { cx } from "@/lib/cx";
import { AuthCard } from "./auth-card";
import { paths } from "@/lib/paths";

/** B · 2-step code (super-admin.md → B). Auto-advance, backspace goes back, paste fills all six. */
export function AdminVerifyForm() {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [backup, setBackup] = useState<string | null>(null); // null = TOTP mode
  const [error, setError] = useState<string | null>(null);
  const [trustDevice, setTrustDevice] = useState(false);
  const [pending, startTransition] = useTransition();
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  const verify = (code: string, kind: "totp" | "backup") =>
    startTransition(async () => {
      setError(null);
      const r = await adminVerifyCode(code, kind, trustDevice);
      if (!r.ok) return setError(r.error);
      router.push(paths.admin.home);
      router.refresh();
    });

  const setAt = (i: number, value: string) => {
    const next = [...digits];
    next[i] = value;
    setDigits(next);
    if (value && i < 5) boxes.current[i + 1]?.focus();
    if (next.every(Boolean)) verify(next.join(""), "totp");
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const code = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!code) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => code[i] ?? "");
    setDigits(next);
    boxes.current[Math.min(code.length, 5)]?.focus();
    if (code.length === 6) verify(code, "totp");
  };

  return (
    <AuthCard
      footer={
        <>
          <button type="button" onClick={() => setBackup(backup === null ? "" : null)} className="hover:text-white">
            {backup === null ? "Lost your phone? Use a backup code" : "Use authenticator code"}
          </button>
          &nbsp;·&nbsp;
          <Link href={paths.admin.login} className="hover:text-white">
            Back to sign in
          </Link>
        </>
      }
    >
      <div className="flex flex-col items-center text-center">
        <span className="inline-flex size-[52px] items-center justify-center rounded-[14px] bg-success-soft text-success">
          <ShieldCheck size={24} strokeWidth={2} aria-hidden />
        </span>
        <h1 className="mt-4 text-h1 text-ink">Enter your code</h1>
        <p className="mt-1.5 text-[13px] font-medium text-muted">
          {backup === null
            ? "Open your authenticator app and type the 6-digit code."
            : "Type one of the backup codes you saved when you set up 2-step verification."}
        </p>
      </div>

      <form
        noValidate
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (backup === null) verify(digits.join(""), "totp");
          else verify(backup, "backup");
        }}
      >
        {backup === null ? (
          <div className="flex items-center justify-center gap-2" onPaste={onPaste}>
            {digits.map((d, i) => (
              <span key={i} className="contents">
                {i === 3 && <span className="text-muted" aria-hidden>–</span>}
                <input
                  ref={(el) => {
                    boxes.current[i] = el;
                  }}
                  value={d}
                  autoFocus={i === 0}
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  aria-label={`Digit ${i + 1}`}
                  onChange={(e) => setAt(i, e.target.value.replace(/\D/g, "").slice(-1))}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !digits[i] && i > 0) boxes.current[i - 1]?.focus();
                    if (e.key === "ArrowLeft" && i > 0) boxes.current[i - 1]?.focus();
                    if (e.key === "ArrowRight" && i < 5) boxes.current[i + 1]?.focus();
                  }}
                  className={cx(
                    "h-14 w-12 rounded-input border bg-surface text-center text-[22px] font-bold text-ink tabular-nums outline-none transition",
                    error ? "border-danger" : "border-line focus:border-[1.5px] focus:border-terracotta",
                  )}
                />
              </span>
            ))}
          </div>
        ) : (
          <Input
            autoFocus
            aria-label="Backup code"
            placeholder="xxxx-xxxx"
            value={backup}
            onChange={(e) => setBackup(e.target.value)}
            invalid={!!error}
          />
        )}
        {error && <p className="mt-2 text-center text-caption text-danger">{error}</p>}
        <Button type="submit" size="lg" fullWidth iconRight={ArrowRight} disabled={pending} className="mt-5">
          Verify and sign in
        </Button>
        <div className="mt-4 flex justify-center">
          <Checkbox
            name="trustDevice"
            label="Trust this device for 30 days"
            checked={trustDevice}
            onChange={(e) => setTrustDevice(e.target.checked)}
          />
        </div>
      </form>
    </AuthCard>
  );
}
