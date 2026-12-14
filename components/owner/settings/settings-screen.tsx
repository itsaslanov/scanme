"use client";

import { Lock, Mail, Trash2, User, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/field";
import { Toggle } from "@/components/ui/toggle";
import { toast } from "@/components/ui/toast";
import { Card, PageHeader } from "@/components/owner/page-header";
import {
  deleteRestaurant,
  setWeeklyReport,
  updateDisplaySettings,
  updateOwnerName,
} from "@/lib/data/owner-actions";
import { changeOwnerPassword } from "@/lib/data/auth-actions";
import type { MenuDisplaySettings } from "@/lib/domain/types";
import { paths } from "@/lib/paths";
import { PasswordDialog } from "./password-dialog";
import { useNow } from "@/lib/client/use-now";
import { changedAgo, type OwnerKey } from "@/lib/i18n/owner";
import { useOwnerI18n } from "@/components/owner/i18n";

/** E · Settings (owner-panel.md → E). Toggles save immediately. */

const DISPLAY_ROWS: { key: keyof MenuDisplaySettings; label: OwnerKey; hint: OwnerKey }[] = [
  { key: "showPhotos", label: "settings.showPhotos", hint: "settings.showPhotosHint" },
  { key: "showDietTags", label: "settings.showDietTags", hint: "settings.showDietTagsHint" },
  { key: "showAllergens", label: "settings.showAllergens", hint: "settings.showAllergensHint" },
  { key: "showSpiceLevel", label: "settings.showSpiceLevel", hint: "settings.showSpiceLevelHint" },
  { key: "showSoldOut", label: "settings.showSoldOut", hint: "settings.showSoldOutHint" },
];

export function SettingsScreen({
  userName,
  email,
  passwordChangedAt,
  display: serverDisplay,
  weeklyReport: serverWeekly,
}: {
  userName: string;
  email: string;
  passwordChangedAt: string;
  display: MenuDisplaySettings;
  weeklyReport: boolean;
}) {
  const { t } = useOwnerI18n();
  const [, startTransition] = useTransition();
  const [display, applyDisplay] = useOptimistic(
    serverDisplay,
    (s: MenuDisplaySettings, patch: Partial<MenuDisplaySettings>) => ({ ...s, ...patch }),
  );
  const [weekly, applyWeekly] = useOptimistic(serverWeekly, (_: boolean, v: boolean) => v);
  const router = useRouter();
  const [editName, setEditName] = useState(false);
  const [changePassword, setChangePassword] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const now = useNow();

  const report = (r: { ok: boolean; error?: string }) => {
    if (!r.ok) toast(r.error ?? t("common.saveFailed"), "error");
  };

  const setDisplay = (key: keyof MenuDisplaySettings, value: boolean) =>
    startTransition(async () => {
      applyDisplay({ [key]: value });
      report(await updateDisplaySettings({ [key]: value }));
    });

  return (
    <>
      <PageHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />
      <div className="flex items-start gap-5">
        <div className="min-w-0 flex-1 space-y-5">
          <Card title={t("settings.account")}>
            <ul className="mt-4 space-y-4">
              <AccountRow icon={User} label={t("settings.name")} value={userName} action={t("settings.edit")} onAction={() => setEditName(true)} />
              <AccountRow
                icon={Mail}
                label={t("common.email")}
                value={email}
                action={t("settings.change")}
                disabledReason={t("settings.emailDisabled")}
              />
              <AccountRow
                icon={Lock}
                label={t("common.password")}
                value={now ? changedAgo(t, passwordChangedAt, now) : "\u00a0"}
                action={t("settings.change")}
                onAction={() => setChangePassword(true)}
              />
            </ul>
          </Card>

          <Card title={t("settings.display")} subtitle={t("settings.displaySubtitle")}>
            <ul className="mt-4 space-y-[18px]">
              {DISPLAY_ROWS.map((row) => (
                <ToggleRow
                  key={row.key}
                  label={t(row.label)}
                  hint={t(row.hint)}
                  checked={display[row.key]}
                  onChange={(v) => setDisplay(row.key, v)}
                />
              ))}
            </ul>
          </Card>
        </div>

        <div className="w-[380px] shrink-0 space-y-5">
          <Card title={t("settings.notifications")}>
            <ul className="mt-4">
              <ToggleRow
                label={t("settings.weekly")}
                hint={t("settings.weeklyHint")}
                checked={weekly}
                onChange={(v) =>
                  startTransition(async () => {
                    applyWeekly(v);
                    report(await setWeeklyReport(v));
                  })
                }
              />
            </ul>
          </Card>

          <section className="rounded-card border border-danger/30 bg-danger-soft/60 p-6">
            <h2 className="text-base font-bold text-danger">{t("settings.danger")}</h2>
            <p className="mt-2 text-[13px] font-medium text-ink/70">{t("settings.dangerBody")}</p>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mt-4 inline-flex h-[38px] items-center gap-1.5 rounded-[10px] border border-danger bg-surface px-3.5 text-sm font-bold text-danger transition hover:bg-danger-soft"
            >
              <Trash2 size={16} strokeWidth={2} aria-hidden />
              {t("settings.deleteRestaurant")}
            </button>
          </section>
        </div>
      </div>

      <NameDialog open={editName} onClose={() => setEditName(false)} initial={userName} />
      <PasswordDialog
        open={changePassword}
        onClose={() => setChangePassword(false)}
        text={{
          title: t("pw.title"),
          current: t("pw.current"),
          next: t("pw.next"),
          hint: t("pw.hint"),
          cancel: t("common.cancel"),
          submit: t("pw.submit"),
          close: t("common.close"),
          show: t("common.showPassword"),
          hide: t("common.hidePassword"),
        }}
        onSubmit={async (current, next) => {
          const r = await changeOwnerPassword(current, next);
          if (!r.ok) return r.error;
          toast(t("settings.passwordChanged"));
          return null;
        }}
      />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        danger
        title={t("settings.deleteTitle")}
        body={t("settings.deleteBody")}
        confirmLabel={t("settings.deleteRestaurant")}
        cancelLabel={t("common.cancel")}
        onConfirm={() =>
          startTransition(async () => {
            const r = await deleteRestaurant();
            setConfirmDelete(false);
            report(r);
            if (r.ok) {
              router.push(paths.owner.signup);
              router.refresh();
            }
          })
        }
      />
    </>
  );
}

/** Icon tile + label/value + text action (owner and admin settings). */
export function AccountRow({
  icon: Icon,
  label,
  value,
  action,
  onAction,
  disabledReason,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  action: string;
  onAction?: () => void;
  disabledReason?: string;
}) {
  return (
    <li className="flex items-center gap-3">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-sand text-ink">
        <Icon size={18} strokeWidth={2} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium text-muted">{label}</span>
        <span className="block truncate text-[15px] font-semibold text-ink">{value}</span>
      </span>
      <button
        type="button"
        onClick={onAction}
        disabled={!!disabledReason}
        title={disabledReason}
        className="text-[13px] font-bold text-terracotta hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
      >
        {action}
      </button>
    </li>
  );
}

/** Label + hint + Toggle (owner and admin settings). */
export function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <li className="flex items-center gap-4">
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink">{label}</span>
        <span className="block text-xs font-medium text-muted">{hint}</span>
      </span>
      <Toggle checked={checked} onCheckedChange={onChange} label={label} />
    </li>
  );
}

function NameDialog({ open, onClose, initial }: { open: boolean; onClose: () => void; initial: string }) {
  const { t } = useOwnerI18n();
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const submit = () =>
    startTransition(async () => {
      const r = await updateOwnerName(value);
      if (!r.ok) return toast(r.error, "error");
      toast(t("common.saved"));
      onClose();
    });
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("settings.editName")}
      closeLabel={t("common.close")}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            {t("common.cancel")}
          </Button>
          <Button onClick={submit} disabled={pending}>
            {t("common.save")}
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
        <Input autoFocus aria-label={t("settings.name")} value={value} maxLength={30} onChange={(e) => setValue(e.target.value)} />
      </form>
    </Dialog>
  );
}
