import { ScanLine, Utensils } from "lucide-react";
import { qrPath, type QrMatrix } from "@/lib/qr/render";
import { cx } from "@/lib/cx";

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

/** Inline QR as SVG in the given text colour class. */
export function QrSvg({ matrix, className }: { matrix: QrMatrix; className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${matrix.size} ${matrix.size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="QR 코드"
      className={className}
    >
      <path d={qrPath(matrix)} fill="currentColor" />
    </svg>
  );
}

/** A6 table card preview, 266 × ~368 as in the mock (spec text says ~222 × 260). Latin name always. */
export function TableCard({
  matrix,
  name,
  color,
  className,
}: {
  matrix: QrMatrix;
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
        <QrSvg matrix={matrix} className="size-[148px] text-forest" />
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
