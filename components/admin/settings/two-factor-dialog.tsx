"use client";

import { QRCodeSVG } from "qrcode.react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { confirmTwoFactor, disableTwoFactor, startTwoFactor } from "@/lib/data/admin-actions";

/**
 * Settings → Security → 2-step verification.
 *
 * Turning on: 1 password → 2 scan the QR code with an authenticator app, save
 * the backup codes, type the first code. 2-step is only on after that code.
 * Turning off: password.
 */
export function TwoFactorDialog({
  mode,
  onClose,
  onDone,
}: {
  /** null = closed */
  mode: "enable" | "disable" | null;
  onClose: () => void;
  /** Called with the new state after it saved. */
  onDone: (enabled: boolean) => void;
}) {
  const [password, setPassword] = useState("");
  const [setup, setSetup] = useState<{ totpURI: string; backupCodes: string[] } | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setPassword("");
    setSetup(null);
    setCode("");
    setError(null);
    onClose();
  };

  const submit = () =>
    startTransition(async () => {
      setError(null);
      if (mode === "disable") {
        const r = await disableTwoFactor(password);
        if (!r.ok) return setError(r.error);
        onDone(false);
        return close();
      }
      if (!setup) {
        const r = await startTwoFactor(password);
        if (!r.ok) return setError(r.error);
        setPassword("");
        return setSetup({ totpURI: r.totpURI, backupCodes: r.backupCodes });
      }
      const r = await confirmTwoFactor(code);
      if (!r.ok) return setError(r.error);
      onDone(true);
      close();
    });

  const secret = setup ? (new URL(setup.totpURI).searchParams.get("secret") ?? "") : "";
  const title =
    mode === "disable" ? "Turn off 2-step verification?" : setup ? "Scan with your authenticator app" : "Turn on 2-step verification";
  const submitLabel = mode === "disable" ? "Turn off" : setup ? "Turn on" : "Continue";

  return (
    <Dialog
      open={mode !== null}
      onClose={close}
      title={title}
      closeLabel="Close"
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant={mode === "disable" ? "danger" : "primary"}
            onClick={submit}
            disabled={pending || (setup ? code.replace(/\D/g, "").length !== 6 : !password)}
          >
            {submitLabel}
          </Button>
        </>
      }
    >
      <form
        noValidate
        className="mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {!setup ? (
          <>
            <p className="mb-4 text-[13px] font-medium text-muted">
              {mode === "disable"
                ? "Anyone with your password could sign in to the admin console. Enter your password to confirm."
                : "Enter your password to start. You’ll need an authenticator app such as Google Authenticator or 1Password."}
            </p>
            <Field label="Password" htmlFor="tf-password" error={error}>
              <PasswordInput
                id="tf-password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                invalid={!!error}
              />
            </Field>
          </>
        ) : (
          <>
            <div className="flex gap-4">
              <div className="shrink-0 rounded-card-sm border border-line bg-white p-2.5">
                <QRCodeSVG value={setup.totpURI} size={132} marginSize={0} title="2-step setup QR code" />
              </div>
              <div className="min-w-0 text-[13px] font-medium text-muted">
                <p>Scan the code, or type this key into the app:</p>
                <p className="mt-1.5 font-mono text-xs break-all text-ink select-all">{secret}</p>
              </div>
            </div>
            <p className="mt-4 text-[13px] font-semibold text-ink">Backup codes</p>
            <p className="text-xs font-medium text-muted">
              Each works once, if you lose your phone. Save them now: they won’t be shown again.
            </p>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-input bg-sand px-3.5 py-2.5 font-mono text-[13px] text-ink select-all">
              {setup.backupCodes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <Field label="6-digit code from the app" htmlFor="tf-code" error={error} className="mt-4">
              <Input
                id="tf-code"
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="123 456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                invalid={!!error}
              />
            </Field>
          </>
        )}
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}
