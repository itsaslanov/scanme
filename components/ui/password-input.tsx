"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Input } from "./field";

/** Password input with the trailing eye toggle (auth screens). */
export function PasswordInput({
  showLabel = "Show password",
  hideLabel = "Hide password",
  ...props
}: Omit<ComponentProps<typeof Input>, "type" | "trailing"> & {
  showLabel?: string;
  hideLabel?: string;
}) {
  const [visible, setVisible] = useState(false);
  const EyeIcon = visible ? EyeOff : Eye;
  return (
    <Input
      icon={Lock}
      autoComplete="current-password"
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          className="-mr-1 rounded-small p-1 text-muted hover:text-ink"
        >
          <EyeIcon size={18} strokeWidth={2} aria-hidden />
        </button>
      }
    />
  );
}
