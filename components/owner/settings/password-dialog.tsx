"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";

/** Copy for the dialog: Korean in the owner panel, English in the admin console. */
export interface PasswordDialogText {
  title: string;
  current: string;
  next: string;
  hint: string;
  cancel: string;
  submit: string;
  close: string;
  show: string;
  hide: string;
}

export const PASSWORD_DIALOG_KO: PasswordDialogText = {
  title: "비밀번호 변경",
  current: "현재 비밀번호",
  next: "새 비밀번호",
  hint: "8자 이상, 숫자 포함. 다른 기기에서는 로그아웃돼요.",
  cancel: "취소",
  submit: "변경하기",
  close: "닫기",
  show: "비밀번호 보기",
  hide: "비밀번호 숨기기",
};

export const PASSWORD_DIALOG_EN: PasswordDialogText = {
  title: "Change password",
  current: "Current password",
  next: "New password",
  hint: "At least 10 characters, with a number. Your other devices get signed out.",
  cancel: "Cancel",
  submit: "Change password",
  close: "Close",
  show: "Show password",
  hide: "Hide password",
};

/** Settings → Password → Change (owner and admin). Errors show inline under the fields. */
export function PasswordDialog({
  open,
  onClose,
  text,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  text: PasswordDialogText;
  /** Returns an error to show, or null on success (the dialog then closes). */
  onSubmit: (current: string, next: string) => Promise<string | null>;
}) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setCurrent("");
    setNext("");
    setError(null);
    onClose();
  };
  const submit = () =>
    startTransition(async () => {
      const e = await onSubmit(current, next);
      if (e) return setError(e);
      close();
    });

  return (
    <Dialog
      open={open}
      onClose={close}
      title={text.title}
      closeLabel={text.close}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={pending}>
            {text.cancel}
          </Button>
          <Button onClick={submit} disabled={pending || !current || !next}>
            {text.submit}
          </Button>
        </>
      }
    >
      <form
        noValidate
        className="mt-3 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Field label={text.current} htmlFor="pw-current">
          <PasswordInput
            id="pw-current"
            autoFocus
            autoComplete="current-password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            showLabel={text.show}
            hideLabel={text.hide}
          />
        </Field>
        <Field label={text.next} htmlFor="pw-next" error={error} hint={error ? undefined : text.hint}>
          <PasswordInput
            id="pw-next"
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            invalid={!!error}
            showLabel={text.show}
            hideLabel={text.hide}
          />
        </Field>
        {/* Enter in either field submits. */}
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}
