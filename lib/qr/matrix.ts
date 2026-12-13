import "server-only";
import QRCode from "qrcode";
import type { QrMatrix } from "./render";

/** Encode text as a QR grid (error correction M). Server only: keeps the encoder out of the browser bundle. */
export function qrMatrix(text: string): QrMatrix {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  let cells = "";
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) cells += modules.get(x, y) ? "1" : "0";
  }
  return { size: modules.size, cells };
}
