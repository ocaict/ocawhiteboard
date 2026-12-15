import { exportToBlob, exportToSvg } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";

export async function createPng(api: ExcalidrawImperativeAPI): Promise<Blob> {
  return exportToBlob({
    elements: api.getSceneElements(),
    appState: { ...api.getAppState(), exportBackground: true },
    files: api.getFiles(),
    mimeType: "image/png",
    quality: 1,
  });
}

export async function createSvg(api: ExcalidrawImperativeAPI): Promise<string> {
  const svg = await exportToSvg({
    elements: api.getSceneElements(),
    appState: { ...api.getAppState(), exportBackground: true },
    files: api.getFiles(),
  });
  return new XMLSerializer().serializeToString(svg);
}

import { pdfPageSize } from "./pdfPage";

export { pdfPageSize };
export type { PdfPage } from "./pdfPage";

export async function createPdf(api: ExcalidrawImperativeAPI): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const png = await createPng(api);
  const bitmap = await createImageBitmap(png);
  const page = pdfPageSize(bitmap.width, bitmap.height);
  const doc = new jsPDF({ unit: "mm", format: [page.width, page.height], orientation: page.orientation });
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(png);
  });
  doc.addImage(dataUrl, "PNG", 0, 0, page.width, page.height);
  return doc.output("blob");
}

