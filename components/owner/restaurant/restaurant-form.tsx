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
import { useOwnerI18n } from "@/components/owner/i18n";
import type { OwnerKey } from "@/lib/i18n/owner";

/** D · Restaurant info (owner-panel.md → D). */

/**
 * Cuisine choices. The saved value stays the Korean text (existing restaurants
 * have it, and translation uses it as context); only the label follows the UI language.
 */
const CUISINES: { value: string; label: OwnerKey }[] = [
  { value: "한식 구이 · 찌개", label: "cuisine.koreanGrill" },
  { value: "한식", label: "cuisine.korean" },
  { value: "분식", label: "cuisine.snack" },
  { value: "중식", label: "cuisine.chinese" },
  { value: "일식", label: "cuisine.japanese" },
  { value: "양식", label: "cuisine.western" },
  { value: "아시아 요리", label: "cuisine.asian" },
  { value: "중앙아시아 요리", label: "cuisine.centralAsian" },
  { value: "카페 · 디저트", label: "cuisine.cafe" },
  { value: "주점", label: "cuisine.bar" },
  { value: "기타", label: "cuisine.other" },
];

export function RestaurantForm({ restaurant: r }: { restaurant: Restaurant }) {
  const { t } = useOwnerI18n();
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

  // A cuisine typed in before this list existed is kept as its own option.
  const known = CUISINES.some((c) => c.value === cuisine);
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
      if (res.notice) toast(res.notice, "notice");
      else toast(t("common.saved"));
    });

  const upload = async (kind: "cover" | "logo", file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await fileToJpegDataUrl(file, kind === "cover" ? 1600 : 600);
      if (kind === "cover") setCover(dataUrl);
      else setLogo(dataUrl);
      startTransition(async () => {
        const res = await setRestaurantImage(kind, dataUrl);
        toast(res.ok ? t(kind === "cover" ? "rest.coverChanged" : "rest.logoChanged") : res.error, res.ok ? "success" : "error");
      });
    } catch {
      toast(t("rest.imageUnreadable"), "error");
    }
  };

  return (
    <>
      <PageHeader
        title={t("rest.title")}
        subtitle={t("rest.subtitle")}
        actions={
          <Button onClick={save} disabled={pending}>
            {t("common.save")}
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
                  {t("rest.changeCover")}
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
              <p className="text-[15px] font-bold text-ink">{t("rest.logo")}</p>
              <p className="text-xs font-medium text-muted">{t("rest.logoHint")}</p>
            </div>
            <ImageUpload onFile={(f) => upload("logo", f)}>
              {(open) => (
                <Button variant="secondary" icon={Upload} onClick={open}>
                  {t("rest.upload")}
                </Button>
              )}
            </ImageUpload>
          </div>

          <div className="mt-4 space-y-4">
            <Field label={t("rest.name")} labelTone="muted" htmlFor="r-name">
              <Input id="r-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            </Field>
            <div className="flex gap-3">
              <Field label={t("rest.cuisine")} labelTone="muted" htmlFor="r-cuisine" className="flex-1">
                <Select id="r-cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
                  {!known && <option value={cuisine}>{cuisine}</option>}
                  {CUISINES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {t(c.label)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t("rest.phone")} labelTone="muted" htmlFor="r-phone" className="flex-1">
                <Input id="r-phone" type="tel" icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} />
              </Field>
            </div>
            <Field
              label={t("rest.address")}
              labelTone="muted"
              htmlFor="r-address"
              hint={areaHint ? t("rest.addressHint", { area: areaHint }) : undefined}
            >
              <Input id="r-address" icon={MapPin} value={address} onChange={(e) => setAddress(e.target.value)} />
            </Field>
            <Field
              label={t("rest.menuLanguage")}
              labelTone="muted"
              htmlFor="r-lang"
              hint={t("rest.menuLanguageHint")}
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
  const { t } = useOwnerI18n();
  const now = useNow();
  const status = now ? getOpenStatus(hours, now, breakTime) : null;
  const dayName = (d: Weekday) => t(`day.${d}`);
  const update = (day: Weekday, patch: Partial<DayHours>) =>
    onChange(hours.map((h) => (h.day === day ? { ...h, ...patch } : h)));

  return (
    <section className="w-[380px] shrink-0 rounded-card border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-bold text-ink">{t("rest.hours")}</h2>
        {status &&
          (status.open ? (
            <StatusBadge tone="success">{t("rest.openNow")}</StatusBadge>
          ) : (
            <StatusBadge tone="cream">{t("rest.closedNow")}</StatusBadge>
          ))}
      </div>
      <ul className="mt-4 space-y-2.5">
        {hours.map((h) => (
          <li key={h.day} className="flex h-10 items-center gap-3">
            <Toggle checked={h.isOpen} onCheckedChange={(v) => update(h.day, { isOpen: v })} label={t("rest.dayOpen", { day: dayName(h.day) })} />
            <span className={cx("flex-1 text-[15px] font-medium", h.isOpen ? "text-ink" : "text-muted")}>{dayName(h.day)}</span>
            {h.isOpen ? (
              <TimeRange
                label={dayName(h.day)}
                start={h.opens}
                end={h.closes}
                onChange={(opens, closes) => update(h.day, { opens, closes })}
              />
            ) : (
              <span className="px-2.5 text-[13px] font-medium text-muted">{t("rest.dayOff")}</span>
            )}
          </li>
        ))}
      </ul>

      {breakTime ? (
        <div className="mt-4 flex h-10 items-center gap-3 border-t border-line pt-4">
          <span className="flex-1 text-[15px] font-medium text-ink">{t("rest.break")}</span>
          <TimeRange
            label={t("rest.break")}
            start={breakTime.start}
            end={breakTime.end}
            onChange={(start, end) => onBreakChange({ start, end })}
          />
          <button type="button" onClick={() => onBreakChange(null)} className="text-[13px] font-bold text-danger hover:underline">
            {t("common.delete")}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onBreakChange({ start: "15:00", end: "17:00" })}
          className="mt-4 text-[13px] font-bold text-terracotta hover:underline"
        >
          {t("rest.addBreak")}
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
  const { t } = useOwnerI18n();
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
          aria-label={t("rest.timeStart", { label })}
          value={start}
          onChange={(e) => onChange(e.target.value, end)}
          className="bg-transparent tabular-nums outline-none"
        />
        –
        <input
          type="time"
          aria-label={t("rest.timeEnd", { label })}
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
      aria-label={t("rest.timeEdit", { label, range: `${start}–${end}` })}
      className="inline-flex h-[30px] items-center gap-1.5 rounded-small bg-sand px-2.5 text-[13px] font-semibold text-ink tabular-nums transition hover:brightness-95"
    >
      <Clock size={13} strokeWidth={2} aria-hidden />
      {start} – {end}
    </button>
  );
}
