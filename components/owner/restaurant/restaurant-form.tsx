"use client";

import Image from "next/image";
import { Camera, Clock, Globe, ImageIcon, MapPin, Phone, Upload, Utensils } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Field, Input, Select } from "@/components/ui/field";
import { Toggle } from "@/components/ui/toggle";
import { toast } from "@/components/ui/toast";
import { PageHeader } from "@/components/owner/page-header";
import { setRestaurantImage, updateRestaurantInfo } from "@/lib/data/owner-actions";
import type { DayHours, Restaurant, Weekday } from "@/lib/domain/types";
import { deriveAreaLabel } from "@/lib/area-label";
import { fileToJpegDataUrl } from "@/lib/client/resize-image";
import { useNow } from "@/lib/client/use-now";
import { getOpenStatus } from "@/lib/format";
import { LANGUAGES } from "@/lib/i18n/languages";
import { cx } from "@/lib/cx";

/** D · Restaurant info (owner-panel.md → D). */

const DAY_KO: Record<Weekday, string> = {
  mon: "월요일",
  tue: "화요일",
  wed: "수요일",
  thu: "목요일",
  fri: "금요일",
  sat: "토요일",
  sun: "일요일",
};

const CUISINES = [
  "한식 구이 · 찌개",
  "한식",
  "분식",
  "중식",
  "일식",
  "양식",
  "아시아 요리",
  "중앙아시아 요리",
  "카페 · 디저트",
  "주점",
  "기타",
];

export function RestaurantForm({ restaurant: r }: { restaurant: Restaurant }) {
  const [name, setName] = useState(r.name);
  const [cuisine, setCuisine] = useState(r.cuisine);
  const [phone, setPhone] = useState(r.phone);
  const [address, setAddress] = useState(r.address);
  const [menuLanguage, setMenuLanguage] = useState(r.menuLanguage);
  const [hours, setHours] = useState<DayHours[]>(r.hours);
  const [breakTime, setBreakTime] = useState(r.breakTime);
  const [cover, setCover] = useState(r.coverUrl);
  const [logo, setLogo] = useState(r.logoUrl);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const cuisineOptions = CUISINES.includes(cuisine) ? CUISINES : [cuisine, ...CUISINES];
  const areaHint = deriveAreaLabel(address);

  const save = () =>
    startTransition(async () => {
      setError(null);
      const res = await updateRestaurantInfo({ name, cuisine, phone, address, menuLanguage, hours, breakTime });
      if (!res.ok) {
        setError(res.error);
        toast(res.error, "error");
        return;
      }
      toast("저장했어요");
    });

  const upload = async (kind: "cover" | "logo", file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await fileToJpegDataUrl(file, kind === "cover" ? 1600 : 600);
      if (kind === "cover") setCover(dataUrl);
      else setLogo(dataUrl);
      startTransition(async () => {
        const res = await setRestaurantImage(kind, dataUrl);
        toast(res.ok ? (kind === "cover" ? "커버를 바꿨어요" : "로고를 바꿨어요") : res.error, res.ok ? "success" : "error");
      });
    } catch {
      toast("이미지를 읽을 수 없어요. 다른 파일을 선택해 주세요.", "error");
    }
  };

  return (
    <>
      <PageHeader
        title="매장 정보"
        subtitle="손님이 메뉴 상단에서 보는 정보예요."
        actions={
          <Button onClick={save} disabled={pending}>
            저장하기
          </Button>
        }
      />
      {error && (
        <p role="alert" className="-mt-2 mb-4 rounded-input bg-danger-soft px-4 py-2.5 text-[13px] font-medium text-danger">
          {error}
        </p>
      )}

      <div className="flex items-start gap-5">
        <section className="min-w-0 flex-1 rounded-card border border-line bg-surface p-6">
          {/* Cover */}
          <ImageUpload onFile={(f) => upload("cover", f)}>
            {(open) => (
              <div className="relative h-[150px] overflow-hidden rounded-[14px] bg-sand">
                {cover ? (
                  <Image src={cover} alt="" fill sizes="600px" className="object-cover" />
                ) : (
                  <ImageIcon size={32} strokeWidth={1.5} className="absolute inset-0 m-auto text-line-strong" aria-hidden />
                )}
                <button
                  type="button"
                  onClick={open}
                  className="absolute bottom-3 left-3 inline-flex h-7 items-center gap-1.5 rounded-pill bg-surface/90 px-2.5 text-xs font-semibold text-ink"
                >
                  <Camera size={13} strokeWidth={2} aria-hidden />
                  커버 변경
                </button>
              </div>
            )}
          </ImageUpload>

          {/* Logo */}
          <div className="mt-4 flex items-center gap-3.5">
            <span className="relative inline-flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-pill bg-terracotta text-white">
              {logo ? (
                <Image src={logo} alt="" fill sizes="128px" className="object-cover" />
              ) : (
                <Utensils size={28} strokeWidth={2} aria-hidden />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-ink">로고</p>
              <p className="text-xs font-medium text-muted">PNG 또는 JPG, 400 × 400 이상</p>
            </div>
            <ImageUpload onFile={(f) => upload("logo", f)}>
              {(open) => (
                <Button variant="secondary" icon={Upload} onClick={open}>
                  업로드
                </Button>
              )}
            </ImageUpload>
          </div>

          <div className="mt-4 space-y-4">
            <Field label="매장 이름" labelTone="muted" htmlFor="r-name">
              <Input id="r-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            </Field>
            <div className="flex gap-3">
              <Field label="음식 종류" labelTone="muted" htmlFor="r-cuisine" className="flex-1">
                <Select id="r-cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
                  {cuisineOptions.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              </Field>
              <Field label="전화번호" labelTone="muted" htmlFor="r-phone" className="flex-1">
                <Input id="r-phone" type="tel" icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} />
              </Field>
            </div>
            <Field
              label="주소"
              labelTone="muted"
              htmlFor="r-address"
              hint={areaHint ? `손님에게는 ‘${areaHint}’으로 표시돼요` : undefined}
            >
              <Input id="r-address" icon={MapPin} value={address} onChange={(e) => setAddress(e.target.value)} />
            </Field>
            <Field
              label="메뉴 언어"
              labelTone="muted"
              htmlFor="r-lang"
              hint="메뉴를 작성하는 언어예요. 예: 베트남 식당은 베트남어. 손님은 원하는 언어로 볼 수 있어요."
            >
              <Select id="r-lang" icon={Globe} value={menuLanguage} onChange={(e) => setMenuLanguage(e.target.value)}>
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </section>

        <HoursCard hours={hours} onChange={setHours} breakTime={breakTime} onBreakChange={setBreakTime} />
      </div>
    </>
  );
}

/** Hidden file input + render prop that opens it. */
function ImageUpload({
  onFile,
  children,
}: {
  onFile: (file: File | undefined) => void;
  children: (open: () => void) => React.ReactNode;
}) {
  const id = useId();
  const open = () => document.getElementById(id)?.click();
  return (
    <>
      {children(open)}
      <input
        id={id}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </>
  );
}

function HoursCard({
  hours,
  onChange,
  breakTime,
  onBreakChange,
}: {
  hours: DayHours[];
  onChange: (h: DayHours[]) => void;
  breakTime: Restaurant["breakTime"];
  onBreakChange: (b: Restaurant["breakTime"]) => void;
}) {
  const now = useNow();
  const status = now ? getOpenStatus(hours, now, breakTime) : null;
  const update = (day: Weekday, patch: Partial<DayHours>) =>
    onChange(hours.map((h) => (h.day === day ? { ...h, ...patch } : h)));

  return (
    <section className="w-[380px] shrink-0 rounded-card border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-bold text-ink">영업시간</h2>
        {status &&
          (status.open ? (
            <StatusBadge tone="success">영업 중</StatusBadge>
          ) : (
            <StatusBadge tone="cream">영업 종료</StatusBadge>
          ))}
      </div>
      <ul className="mt-4 space-y-2.5">
        {hours.map((h) => (
          <li key={h.day} className="flex h-10 items-center gap-3">
            <Toggle checked={h.isOpen} onCheckedChange={(v) => update(h.day, { isOpen: v })} label={`${DAY_KO[h.day]} 영업`} />
            <span className={cx("flex-1 text-[15px] font-medium", h.isOpen ? "text-ink" : "text-muted")}>{DAY_KO[h.day]}</span>
            {h.isOpen ? (
              <TimeRange
                label={DAY_KO[h.day]}
                start={h.opens}
                end={h.closes}
                onChange={(opens, closes) => update(h.day, { opens, closes })}
              />
            ) : (
              <span className="px-2.5 text-[13px] font-medium text-muted">휴무</span>
            )}
          </li>
        ))}
      </ul>

      {breakTime ? (
        <div className="mt-4 flex h-10 items-center gap-3 border-t border-line pt-4">
          <span className="flex-1 text-[15px] font-medium text-ink">브레이크 타임</span>
          <TimeRange
            label="브레이크 타임"
            start={breakTime.start}
            end={breakTime.end}
            onChange={(start, end) => onBreakChange({ start, end })}
          />
          <button type="button" onClick={() => onBreakChange(null)} className="text-[13px] font-bold text-danger hover:underline">
            삭제
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onBreakChange({ start: "15:00", end: "17:00" })}
          className="mt-4 text-[13px] font-bold text-terracotta hover:underline"
        >
          + 브레이크 타임 추가 (예: 15:00 – 17:00)
        </button>
      )}
    </section>
  );
}

/** Time pill ("🕐 11:00 – 22:00"); click to edit with two native time inputs. */
function TimeRange({
  label,
  start,
  end,
  onChange,
}: {
  label: string;
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <span
        className="inline-flex h-[30px] items-center gap-1 rounded-small bg-sand px-1.5 text-[13px] font-semibold text-ink"
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setEditing(false)}
      >
        <input
          type="time"
          autoFocus
          aria-label={`${label} 시작`}
          value={start}
          onChange={(e) => onChange(e.target.value, end)}
          className="bg-transparent tabular-nums outline-none"
        />
        –
        <input
          type="time"
          aria-label={`${label} 마감`}
          value={end}
          onChange={(e) => onChange(start, e.target.value)}
          className="bg-transparent tabular-nums outline-none"
        />
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      aria-label={`${label} ${start}–${end} 변경`}
      className="inline-flex h-[30px] items-center gap-1.5 rounded-small bg-sand px-2.5 text-[13px] font-semibold text-ink tabular-nums transition hover:brightness-95"
    >
      <Clock size={13} strokeWidth={2} aria-hidden />
      {start} – {end}
    </button>
  );
}
