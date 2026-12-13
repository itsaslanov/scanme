/**
 * Render a QR grid as SVG path data, onto a canvas, or as a one-page PDF.
 * Pure functions, safe on server and client.
 */

export interface QrMatrix {
  size: number;
  /** size × size chars, row by row: "1" = dark module. */
  cells: string;
}

const dark = (m: QrMatrix, x: number, y: number) => m.cells[y * m.size + x] === "1";

/**
 * Read the grid back from a QR <svg> rendered by qrcode.react (marginSize 0):
 * size from the viewBox, dark runs from the foreground path ("M{x} {y}h{len}…").
 * Lets downloads use exactly the code shown on screen.
 */
export function matrixFromSvg(svg: SVGSVGElement): QrMatrix {
  const size = svg.viewBox.baseVal.width;
  const paths = svg.querySelectorAll("path");
  const fg = paths[paths.length - 1];
  const grid = new Array<string>(size * size).fill("0");
  for (const m of (fg?.getAttribute("d") ?? "").matchAll(/M(\d+)[ ,](\d+)\s*h(\d+)/g)) {
    const [x, y, len] = [Number(m[1]), Number(m[2]), Number(m[3])];
    for (let i = 0; i < len; i++) grid[y * size + x + i] = "1";
  }
  return { size, cells: grid.join("") };
}

/** SVG path in module units. Merges horizontal runs per row to keep it short. */
export function qrPath(m: QrMatrix): string {
  let d = "";
  for (let y = 0; y < m.size; y++) {
    let x = 0;
    while (x < m.size) {
      if (!dark(m, x, y)) {
        x++;
        continue;
      }
      const start = x;
      while (x < m.size && dark(m, x, y)) x++;
      d += `M${start} ${y}h${x - start}v1h${start - x}z`;
    }
  }
  return d;
}

/** Standalone SVG file contents. `margin` in modules (the QR quiet zone is 4). */
export function qrSvg(m: QrMatrix, color: string, margin = 4): string {
  const s = m.size + margin * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#ffffff"/><path transform="translate(${margin} ${margin})" fill="${color}" d="${qrPath(m)}"/></svg>`;
}

/** Draw the QR into a square area of a 2D canvas context. */
export function drawQr(
  ctx: CanvasRenderingContext2D,
  m: QrMatrix,
  x: number,
  y: number,
  width: number,
  color: string,
) {
  const cell = width / m.size;
  ctx.fillStyle = color;
  for (let row = 0; row < m.size; row++) {
    for (let col = 0; col < m.size; col++) {
      if (dark(m, col, row)) {
        // +0.5 overlap avoids hairline gaps between modules.
        ctx.fillRect(x + col * cell, y + row * cell, cell + 0.5, cell + 0.5);
      }
    }
  }
}

/** "#1A312A" → "0.102 0.192 0.165" for PDF colour operators. */
function pdfRgb(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255).toFixed(3)).join(" ");
}

/**
 * Minimal one-page PDF with the QR as vector squares, centered on an A6
 * page (298 × 420 pt). Vector output prints sharp at any size.
 */
export function qrPdf(m: QrMatrix, color: string): Uint8Array {
  const pageW = 298;
  const pageH = 420;
  const qrW = 220;
  const cell = qrW / m.size;
  const ox = (pageW - qrW) / 2;
  const oy = (pageH - qrW) / 2;

  let content = `${pdfRgb(color)} rg\n`;
  for (let y = 0; y < m.size; y++) {
    for (let x = 0; x < m.size; x++) {
      if (!dark(m, x, y)) continue;
      // PDF origin is bottom-left.
      const px = ox + x * cell;
      const py = oy + (m.size - 1 - y) * cell;
      content += `${px.toFixed(2)} ${py.toFixed(2)} ${cell.toFixed(2)} ${cell.toFixed(2)} re\n`;
    }
  }
  content += "f\n";

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Contents 4 0 R /Resources << >> >>`,
    `<< /Length ${content.length} >>\nstream\n${content}endstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) pdf += `${String(o).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(pdf);
}
