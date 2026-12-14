"use client";

import { Check, Copy, Download, Globe, Info, Link as LinkIcon, Printer, ScanLine } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { PageHeader } from "@/components/owner/page-header";
import { downloadBlob, tokenColor } from "@/lib/client/token-color";
import { formatNumber } from "@/lib/format";
import { drawQr, matrixFromSvg, qrPdf, qrSvg, type QrMatrix } from "@/lib/qr/render";
import { cx } from "@/lib/cx";
import type { PopularDish } from "@/lib/data/analytics";
import { PopularDishesCard } from "./popular-dishes";
import { useOwnerI18n } from "@/components/owner/i18n";
import { CARD_COLORS, QrCode, SCAN_LINE, TableCard, type CardColor } from "./table-card";

/**
 * C · QR codes (owner-panel.md → C). One QR per restaurant: the guest menu
 * URL. Generated in the browser (qrcode.react); downloads read the grid back
 * from the on-screen code, so files always match what the owner sees.
 */
export function QrScreen({
  menuUrl,
  displayLink,
  slug,
  latinName,
  scansThisMonth,
  topLanguageName,
  popularDishes,
  popularBadgeIds,
}: {
  /** Full URL the QR encodes: https://oaziz.kr/menu/hanok-kitchen */
  menuUrl: string;
  /** "oaziz.kr/menu/hanok-kitchen" */
  displayLink: string;
  slug: string;
  latinName: string;
  scansThisMonth: number;
  /** "영어", or null with no data yet. */
  topLanguageName: string | null;
  /** Top dishes, last 30 days (lib/data/analytics.ts → popularDishes). */
  popularDishes: PopularDish[];
  popularBadgeIds: string[];
}) {
  const { t } = useOwnerI18n();
  const [color, setColor] = useState<CardColor>("forest");
  const qrRef = useRef<SVGSVGElement>(null);
  const file = `oaziz-${slug}-qr`;
  const matrix = () => matrixFromSvg(qrRef.current!);

  const downloadPng = async () => {
    const blob = await qrPngBlob(matrix(), tokenColor("forest"));
    downloadBlob(blob, `${file}.png`);
  };
  const downloadSvg = () =>
    downloadBlob(new Blob([qrSvg(matrix(), tokenColor("forest"))], { type: "image/svg+xml" }), `${file}.svg`);
  const downloadPdf = () =>
    downloadBlob(new Blob([qrPdf(matrix(), tokenColor("forest")) as BlobPart], { type: "application/pdf" }), `${file}.pdf`);
  const downloadCard = async () => {
    const blob = await tableCardPngBlob(matrix(), latinName, color);
    downloadBlob(blob, `oaziz-${slug}-table-card.png`);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      toast(t("qr.copied"));
    } catch {
      toast(t("qr.copyFailed"), "error");
    }
  };

  return (
    <>
      <PageHeader
        title={t("qr.title")}
        subtitle={t("qr.subtitle")}
        actions={
          <Button icon={Download} onClick={downloadPng}>
            {t("qr.download")}
          </Button>
        }
      />

      <div className="flex items-start gap-5">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {/* Main card */}
          <section className="rounded-card border border-line bg-surface p-6">
            <h2 className="text-lg font-bold text-ink">{t("qr.cardTitle")}</h2>
            <p className="mt-1 text-[13px] font-medium text-muted">{t("qr.cardSubtitle")}</p>

            <div className="mt-5 flex gap-6">
              <div className="size-[196px] shrink-0 rounded-card-sm border border-line bg-surface p-4">
                <QrCode ref={qrRef} value={menuUrl} className="size-full text-forest" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div>
                  <p className="mb-1.5 text-xs font-medium text-muted">{t("qr.link")}</p>
                  <div className="flex h-11 items-center gap-2 rounded-input bg-sand pr-1.5 pl-3.5">
                    <LinkIcon size={16} strokeWidth={2} className="shrink-0 text-muted" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{displayLink}</span>
                    <button
                      type="button"
                      onClick={copy}
                      className="inline-flex h-8 items-center gap-1.5 rounded-small bg-surface px-3 text-[13px] font-bold text-ink transition hover:brightness-95"
                    >
                      <Copy size={14} strokeWidth={2} aria-hidden />
                      {t("qr.copy")}
                    </button>
                  </div>
                </div>
                <div className="flex gap-3">
                  <StatTile icon={ScanLine} label={t("qr.scans")} value={formatNumber(scansThisMonth)} />
                  <StatTile icon={Globe} label={t("qr.topLanguage")} value={topLanguageName ?? "—"} />
                </div>
                <div className="flex gap-2.5">
                  <Button icon={Download} className="flex-1" onClick={downloadPng}>
                    PNG
                  </Button>
                  <Button icon={Download} variant="secondary" className="flex-1" onClick={downloadSvg}>
                    SVG
                  </Button>
                  <Button icon={Download} variant="secondary" className="flex-1" onClick={downloadPdf}>
                    PDF
                  </Button>
                </div>
              </div>
            </div>

            <p className="mt-5 flex items-center gap-2 rounded-input bg-success-soft px-4 py-3 text-sm font-medium text-success">
              <Info size={16} strokeWidth={2} className="shrink-0" aria-hidden />
              {t("qr.printOnce")}
            </p>
          </section>

          <PopularDishesCard dishes={popularDishes} badgeIds={popularBadgeIds} />
        </div>

        {/* Table card */}
        <section className="w-[318px] shrink-0 rounded-card border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-bold text-ink">{t("qr.tableCard")}</h2>
            <span className="inline-flex h-[22px] items-center rounded-pill bg-sand px-2 text-[11px] font-bold text-muted">A6</span>
          </div>
          <div className="mt-3 flex justify-center rounded-card-sm bg-sand p-5">
            <TableCard url={menuUrl} name={latinName} color={color} />
          </div>

          <p className="mt-4 text-xs font-medium text-muted">{t("qr.cardColor")}</p>
          <div className="mt-2 flex gap-2.5" role="radiogroup" aria-label={t("qr.cardColor")}>
            {CARD_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={c}
                onClick={() => setColor(c)}
                className={cx(
                  "inline-flex size-8 items-center justify-center rounded-pill transition",
                  { forest: "bg-forest", terracotta: "bg-terracotta", cream: "bg-cream", ink: "bg-ink" }[c],
                  color === c && "ring-2 ring-terracotta ring-offset-2 ring-offset-surface",
                )}
              >
                {color === c && (
                  <Check size={14} strokeWidth={3} className={c === "cream" ? "text-ink" : "text-white"} aria-hidden />
                )}
              </button>
            ))}
          </div>

          <div className="mt-4 flex gap-2.5">
            <Button icon={Download} variant="secondary" className="flex-1" onClick={downloadCard}>
              PNG
            </Button>
            <Button icon={Printer} className="flex-1" onClick={() => window.print()}>
              {t("qr.print")}
            </Button>
          </div>
        </section>
      </div>

      {/* Print-only copy, laid out on A6 by the print styles in globals.css. */}
      <div id="print-area" className="hidden">
        <TableCard url={menuUrl} name={latinName} color={color} />
      </div>
    </>
  );
}

function StatTile({ icon: Icon, label, value }: { icon: typeof ScanLine; label: string; value: string }) {
  return (
    <div className="flex-1 rounded-[14px] border border-line bg-surface px-3.5 py-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
        <Icon size={14} strokeWidth={2} aria-hidden />
        {label}
      </p>
      <p className="mt-1 text-[22px] font-extrabold text-ink tabular-nums">{value}</p>
    </div>
  );
}

// ── Canvas exports ──────────────────────────────────────────────────────

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"),
  );
}

/** 1024 px QR with a white quiet zone. */
async function qrPngBlob(matrix: QrMatrix, color: string): Promise<Blob> {
  const size = 1024;
  const margin = Math.round((size / (matrix.size + 8)) * 4);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = tokenColor("white");
  ctx.fillRect(0, 0, size, size);
  drawQr(ctx, matrix, margin, margin, size - margin * 2, color);
  return canvasBlob(canvas);
}

// Lucide paths (24 × 24) for the icons drawn on the card.
const UTENSILS = ["M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2", "M7 2v20", "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"];
const SCAN = ["M3 7V5a2 2 0 0 1 2-2h2", "M17 3h2a2 2 0 0 1 2 2v2", "M21 17v2a2 2 0 0 1-2 2h-2", "M7 21H5a2 2 0 0 1-2-2v-2", "M7 12h10"];

function strokeIcon(ctx: CanvasRenderingContext2D, paths: string[], x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.25;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const p of paths) ctx.stroke(new Path2D(p));
  ctx.restore();
}

/** The table card as a 3× PNG (798 × 1104), same layout as the on-screen preview. */
async function tableCardPngBlob(matrix: QrMatrix, name: string, color: CardColor): Promise<Blob> {
  await document.fonts.ready;
  const s = 3;
  const W = 266;
  const H = 368;
  const canvas = document.createElement("canvas");
  canvas.width = W * s;
  canvas.height = H * s;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(s, s);

  const font = getComputedStyle(document.body).fontFamily;
  const text = color === "cream" ? tokenColor("ink") : tokenColor("white");

  ctx.fillStyle = tokenColor(color);
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 20);
  ctx.fill();

  // Logo (32 circle, top padding 28)
  ctx.fillStyle = tokenColor("terracotta");
  ctx.beginPath();
  ctx.arc(W / 2, 44, 16, 0, Math.PI * 2);
  ctx.fill();
  strokeIcon(ctx, UTENSILS, W / 2 - 8, 36, 16, tokenColor("white"));

  // Name
  ctx.fillStyle = text;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 20px ${font}`;
  ctx.fillText(name, W / 2, 88, W - 40);

  // QR tile (172 incl. 12 padding)
  const tile = 172;
  const tx = (W - tile) / 2;
  const ty = 114;
  ctx.fillStyle = tokenColor("white");
  ctx.beginPath();
  ctx.roundRect(tx, ty, tile, tile, 14);
  ctx.fill();
  drawQr(ctx, matrix, tx + 12, ty + 12, tile - 24, tokenColor("forest"));

  // "Scan for the menu"
  ctx.font = `600 14px ${font}`;
  const label = "Scan for the menu";
  const lw = ctx.measureText(label).width;
  strokeIcon(ctx, SCAN, W / 2 - lw / 2 - 11, 303, 14, text);
  ctx.fillStyle = text;
  ctx.fillText(label, W / 2 + 9, 310);

  // Multilingual line
  ctx.globalAlpha = 0.6;
  ctx.font = `500 10px ${font}`;
  ctx.fillText(SCAN_LINE, W / 2, 335, W - 24);
  ctx.globalAlpha = 1;

  return canvasBlob(canvas);
}
