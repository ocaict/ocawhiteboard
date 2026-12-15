export type PdfPage = { width: number; height: number; orientation: "landscape" | "portrait" };

/** Fit one drawing on a single page. Short side is 297 (A4); long side follows the aspect ratio. */
export function pdfPageSize(width: number, height: number): PdfPage {
  const w = Math.max(1, Number.isFinite(width) ? width : 1);
  const h = Math.max(1, Number.isFinite(height) ? height : 1);
  const shortSide = 297;
  if (w >= h) {
    return { width: shortSide * (w / h), height: shortSide, orientation: "landscape" };
  }
  return { width: shortSide, height: shortSide * (h / w), orientation: "portrait" };
}
