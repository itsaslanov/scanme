"use client";

import { Laptop, Lock, Mail, Plus, Smartphone, User, Wrench } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/field";
import { Toggle } from "@/components/ui/toggle";
import { toast } from "@/components/ui/toast";
import { Card, PageHeader } from "@/components/owner/page-header";
import { AccountRow, ToggleRow } from "@/components/owner/settings/settings-screen";
import type { AdminSettings } from "@/lib/data/admin";
import {
  changeAdminPassword,
  inviteAdmin,
  setPlatformSetting,
  signOutSession,
  updateAdminName,
} from "@/lib/data/admin-actions";
import type { PlatformSettings } from "@/lib/domain/types";
import { useNow } from "@/lib/client/use-now";
import { agoEn, relativeTimeEn } from "@/lib/format";
import { PASSWORD_DIALOG_EN, PasswordDialog } from "@/components/owner/settings/password-dialog";
import { TwoFactorDialog } from "./two-factor-dialog";

/** E · Settings (super-admin.md → E). Toggles save immediately. */

const PLATFORM_ROWS: { key: keyof PlatformSettings; label: string; hint: string }[] = [
  { key: "openSignups", label: "Open sign-ups", hint: "New owners can create restaurants" },
  { key: "autoPublishMenus", label: "Auto-publish new menus", hint: "Menus go live without your review" },
  { key: "autoTranslate", label: "AI auto-translation", hint: "Owners write in their own language — guests read in theirs" },
];

const EMAIL_PENDING = "Email changes come with email sending";

export function AdminSettingsScreen({ settings }: { settings: AdminSettings }) {
  const [, startTransition] = useTransition();
  const [platform, applyPlatform] = useOptimistic(
    settings.platform,
    (s: PlatformSettings, patch: Partial<PlatformSettings>) => ({ ...s, ...patch }),
  );
  const [dialog, setDialog] = useState<"name" | "invite" | "password" | "2fa-on" | "2fa-off" | null>(null);
  const now = useNow();

  const report = (r: { ok: boolean; error?: string }, success?: string) => {
    if (!r.ok) toast(r.error ?? "Couldn’t save", "error");
    else if (success) toast(success);
  };

  const setSetting = (key: keyof PlatformSettings, value: boolean, success?: string) =>
    startTransition(async () => {
      applyPlatform({ [key]: value });
      report(await setPlatformSetting(key, value), success);
    });

  const lastChanged = now ? `Last changed ${agoEn(settings.profile.passwordChangedAt, now)}` : "\u00a0";

  return (
    <>
      <PageHeader variant="admin" title="Settings" subtitle="Your admin account, security and platform rules." />
      <div className="grid grid-cols-2 items-start gap-5">
        <div className="space-y-5">
          <Card title="Profile">
            <ul className="mt-4 space-y-4">
              <AccountRow icon={User} label="Name" value={settings.profile.name} action="Edit" onAction={() => setDialog("name")} />
              <AccountRow icon={Mail} label="Email" value={settings.profile.email} action="Change" disabledReason={EMAIL_PENDING} />
              <AccountRow icon={Lock} label="Password" value={lastChanged} action="Change" onAction={() => setDialog("password")} />
            </ul>
          </Card>

          <Card title="Security" subtitle="Protect the admin console">
            <ul className="mt-4">
              <ToggleRow
                label="2-step verification"
                hint="Authenticator app code on every sign in"
                checked={settings.profile.twoFactorEnabled}
                onChange={(v) => setDialog(v ? "2fa-on" : "2fa-off")}
              />
            </ul>
            <p className="mt-4 text-[13px] font-medium text-muted">Active sessions</p>
            <ul className="mt-3 space-y-3">
              {settings.sessions.map((s) => (
                <li key={s.id} className="flex items-center gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-sand text-ink">
                    {s.device === "laptop" ? (
                      <Laptop size={18} strokeWidth={2} aria-hidden />
                    ) : (
                      <Smartphone size={18} strokeWidth={2} aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-medium text-muted">
                      {s.location} · {s.current ? "Active now" : now ? relativeTimeEn(s.lastActiveAt, now) : ""}
                    </span>
                    <span className="block truncate text-[15px] font-semibold text-ink">{s.label}</span>
                  </span>
                  {s.current ? (
                    <StatusBadge tone="success" dot={false}>
                      This device
                    </StatusBadge>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startTransition(async () => report(await signOutSession(s.id), `Signed out ${s.label}`))}
                      className="text-sm font-bold text-danger hover:underline"
                    >
                      Sign out
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-5">
          <Card title="Platform" subtitle="Rules for every restaurant">
            <ul className="mt-4 space-y-[18px]">
              {PLATFORM_ROWS.map((row) => (
                <ToggleRow
                  key={row.key}
                  label={row.label}
                  hint={row.hint}
                  checked={platform[row.key]}
                  onChange={(v) => setSetting(row.key, v)}
                />
              ))}
            </ul>
          </Card>

          <Card title="Admin team">
            <ul className="mt-4 space-y-3">
              {settings.team.map((m) => (
                <li key={m.id} className="flex items-center gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-pill bg-terracotta text-sm font-bold text-white">
                    {m.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold text-ink">{m.name}</span>
                    <span className="block truncate text-xs font-medium text-muted">{m.email}</span>
                  </span>
                  <StatusBadge tone="cream" dot={false}>
                    Super admin
                  </StatusBadge>
                </li>
              ))}
              {settings.invites.map((i) => (
                <li key={i.email} className="flex items-center gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-pill bg-sand text-sm font-bold text-muted">
                    {i.email.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">{i.email}</span>
                  <StatusBadge tone="warning">Invited</StatusBadge>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setDialog("invite")}
              className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-input border border-dashed border-line-strong text-sm font-semibold text-ink transition hover:bg-background"
            >
              <Plus size={16} strokeWidth={2.25} aria-hidden />
              Invite admin
            </button>
          </Card>

          <section className="flex items-center gap-3.5 rounded-card border border-warning/25 bg-warning-soft px-5 py-4">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-surface text-warning">
              <Wrench size={18} strokeWidth={2} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold text-ink">Maintenance mode</span>
              <span className="block text-xs font-medium text-muted">Guests see “Back soon” on every menu</span>
            </span>
            <Toggle
              checked={platform.maintenanceMode}
              label="Maintenance mode"
              onCheckedChange={(v) =>
                setSetting("maintenanceMode", v, v ? "Maintenance mode is on — guests see “Back soon”" : "Menus are live again")
              }
            />
          </section>
        </div>
      </div>

      <TextDialog
        open={dialog === "name"}
        onClose={() => setDialog(null)}
        title="Edit name"
        label="Name"
        initial={settings.profile.name}
        submitLabel="Save"
        onSubmit={async (v) => {
          const r = await updateAdminName(v);
          report(r, "Saved");
          return r.ok;
        }}
      />
      <TextDialog
        open={dialog === "invite"}
        onClose={() => setDialog(null)}
        title="Invite admin"
        label="Email"
        placeholder="name@oaziz.kr"
        type="email"
        initial=""
        submitLabel="Send invite"
        onSubmit={async (v) => {
          const r = await inviteAdmin(v);
          report(r, "Invite sent");
          return r.ok;
        }}
      />
      <PasswordDialog
        open={dialog === "password"}
        onClose={() => setDialog(null)}
        text={PASSWORD_DIALOG_EN}
        onSubmit={async (current, next) => {
          const r = await changeAdminPassword(current, next);
          if (!r.ok) return r.error;
          toast("Password changed");
          return null;
        }}
      />
      <TwoFactorDialog
        mode={dialog === "2fa-on" ? "enable" : dialog === "2fa-off" ? "disable" : null}
        onClose={() => setDialog(null)}
        onDone={(on) => toast(on ? "2-step verification is on" : "2-step verification is off")}
      />
    </>
  );
}

function TextDialog({
  open,
  onClose,
  title,
  label,
  initial,
  placeholder,
  type = "text",
  submitLabel,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  label: string;
  initial: string;
  placeholder?: string;
  type?: string;
  submitLabel: string;
  onSubmit: (value: string) => Promise<boolean>;
}) {
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const submit = () =>
    startTransition(async () => {
      if (await onSubmit(value)) {
        setValue(initial);
        onClose();
      }
    });
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      closeLabel="Close"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={pending}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form
        className="mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Input
          autoFocus
          aria-label={label}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </form>
    </Dialog>
  );
}
