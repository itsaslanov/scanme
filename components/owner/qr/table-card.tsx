"use client";

import { QRCodeSVG } from "qrcode.react";
import type { Ref } from "react";
import { ScanLine, Utensils } from "lucide-react";
import { cx } from "@/lib/cx";
import { useOwnerI18n } from "@/components/owner/i18n";

/** Table card colours (owner-panel.md → C → "카드 색상"). */
export const CARD_COLORS = ["forest", "terracotta", "cream", "ink"] as const;
export type CardColor = (typeof CARD_COLORS)[number];

const BG: Record<CardColor, string> = {
  forest: "bg-forest text-white",
  terracotta: "bg-terracotta text-white",
  cream: "bg-cream text-ink",
  ink: "bg-ink text-white",
};

/** The printed line under "Scan for the menu". */
export const SCAN_LINE = "메뉴 보기  Menyuni ko‘rish  Меню  扫码看菜单";

/**
 * QR for a URL, generated in the browser by qrcode.react. Colour follows the
 * text colour class (fill="currentColor"); no quiet zone (the tile adds space).
 */
export function QrCode({
  value,
  className,
  ref,
}: {
  value: string;
  className?: string;
  ref?: Ref<SVGSVGElement>;
}) {
  const { t } = useOwnerI18n();
  return (
    <QRCodeSVG
      ref={ref}
      value={value}
      level="M"
      marginSize={0}
      fgColor="currentColor"
      bgColor="transparent"
      title={t("qr.codeLabel")}
      className={className}
    />
  );
}

/** A6 table card preview, 266 × ~368 as in the mock (spec text says ~222 × 260). Latin name always. */
export function TableCard({
  url,
  name,
  color,
  className,
}: {
  /** The URL the QR encodes. */
  url: string;
  name: string;
  color: CardColor;
  className?: string;
}) {
  const onLight = color === "cream";
  return (
    <div
      className={cx(
        "table-card flex w-[266px] flex-col items-center rounded-card px-5 pt-7 pb-6 text-center shadow-floating",
        BG[color],
        className,
      )}
    >
      <span className="inline-flex size-8 items-center justify-center rounded-pill bg-terracotta text-white">
        <Utensils size={16} strokeWidth={2.25} aria-hidden />
      </span>
      <p className="mt-4 max-w-full truncate text-xl leading-6 font-bold">{name}</p>
      <div className="mt-3.5 rounded-[14px] bg-white p-3">
        <QrCode value={url} className="size-[148px] text-forest" />
      </div>
      <p className="mt-3.5 flex h-5 items-center gap-1.5 text-sm font-semibold">
        <ScanLine size={14} strokeWidth={2.25} aria-hidden />
        Scan for the menu
      </p>
      <p className={cx("mt-2 text-[10px] font-medium whitespace-pre", onLight ? "text-ink/60" : "text-white/60")}>
        {SCAN_LINE}
      </p>
    </div>
  );
}
