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
import { PASSWORD_DIALOG_KO, PasswordDialog } from "./password-dialog";
import { useNow } from "@/lib/client/use-now";
import { changedAgoKo } from "@/lib/i18n/owner-labels";

/** E · Settings (owner-panel.md → E). Toggles save immediately. */

const DISPLAY_ROWS: { key: keyof MenuDisplaySettings; label: string; hint: string }[] = [
  { key: "showPhotos", label: "메뉴 사진", hint: "메뉴 목록에 사진 표시" },
  { key: "showDietTags", label: "재료 태그", hint: "돼지고기, 채식 등" },
  { key: "showAllergens", label: "알레르기 안내", hint: "메뉴 상세에 표시" },
  { key: "showSpiceLevel", label: "맵기", hint: "매운 메뉴에 맵기 단계 표시" },
  { key: "showSoldOut", label: "품절 메뉴", hint: "숨기지 않고 흐리게 표시" },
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
    if (!r.ok) toast(r.error ?? "저장하지 못했어요.", "error");
  };

  const setDisplay = (key: keyof MenuDisplaySettings, value: boolean) =>
    startTransition(async () => {
      applyDisplay({ [key]: value });
      report(await updateDisplaySettings({ [key]: value }));
    });

  return (
    <>
      <PageHeader title="설정" subtitle="계정과 손님에게 보이는 메뉴 설정" />
      <div className="flex items-start gap-5">
        <div className="min-w-0 flex-1 space-y-5">
          <Card title="계정">
            <ul className="mt-4 space-y-4">
              <AccountRow icon={User} label="이름" value={userName} action="수정" onAction={() => setEditName(true)} />
              <AccountRow icon={Mail} label="이메일" value={email} action="변경" disabledReason="이메일 변경은 메일 발송 기능이 연결되면 할 수 있어요" />
              <AccountRow
                icon={Lock}
                label="비밀번호"
                value={now ? changedAgoKo(passwordChangedAt, now) : "\u00a0"}
                action="변경"
                onAction={() => setChangePassword(true)}
              />
            </ul>
          </Card>

          <Card title="메뉴 표시" subtitle="손님에게 보이는 메뉴 정보">
            <ul className="mt-4 space-y-[18px]">
              {DISPLAY_ROWS.map((row) => (
                <ToggleRow
                  key={row.key}
                  label={row.label}
                  hint={row.hint}
                  checked={display[row.key]}
                  onChange={(v) => setDisplay(row.key, v)}
                />
              ))}
            </ul>
          </Card>
        </div>

        <div className="w-[380px] shrink-0 space-y-5">
          <Card title="알림">
            <ul className="mt-4">
              <ToggleRow
                label="주간 리포트"
                hint="매주 월요일, 스캔 수와 인기 메뉴"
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
            <h2 className="text-base font-bold text-danger">위험 구역</h2>
            <p className="mt-2 text-[13px] font-medium text-ink/70">
              매장을 삭제하면 메뉴가 사라지고 QR 코드도 작동하지 않아요.
            </p>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mt-4 inline-flex h-[38px] items-center gap-1.5 rounded-[10px] border border-danger bg-surface px-3.5 text-sm font-bold text-danger transition hover:bg-danger-soft"
            >
              <Trash2 size={16} strokeWidth={2} aria-hidden />
              매장 삭제
            </button>
          </section>
        </div>
      </div>

      <NameDialog open={editName} onClose={() => setEditName(false)} initial={userName} />
      <PasswordDialog
        open={changePassword}
        onClose={() => setChangePassword(false)}
        text={PASSWORD_DIALOG_KO}
        onSubmit={async (current, next) => {
          const r = await changeOwnerPassword(current, next);
          if (!r.ok) return r.error;
          toast("비밀번호를 바꿨어요");
          return null;
        }}
      />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        danger
        title="매장을 삭제할까요?"
        body="메뉴와 사진이 모두 사라지고, 인쇄한 QR 코드도 더 이상 작동하지 않아요. 되돌릴 수 없어요."
        confirmLabel="매장 삭제"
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
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const submit = () =>
    startTransition(async () => {
      const r = await updateOwnerName(value);
      if (!r.ok) return toast(r.error, "error");
      toast("저장했어요");
      onClose();
    });
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="이름 수정"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            취소
          </Button>
          <Button onClick={submit} disabled={pending}>
            저장하기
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
        <Input autoFocus aria-label="이름" value={value} maxLength={30} onChange={(e) => setValue(e.target.value)} />
      </form>
    </Dialog>
  );
}
