import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import type { LoadedPdfDocument, LoadedPdfPage, TextRegion } from "@ai-pdf-editor/shared";

export async function buildEditedPdf(document: LoadedPdfDocument, edits: Record<string, string>): Promise<Uint8Array> {
  const pdfDocument = await PDFDocument.load(document.sourceBytes);
  const font = await pdfDocument.embedFont(StandardFonts.Helvetica);
  const pages = pdfDocument.getPages();

  document.pages.forEach((pageData: LoadedPdfPage, pageIndex) => {
    const pdfPage = pages[pageIndex];
    const pageHeight = pdfPage.getHeight();

    pageData.textRegions.forEach((region: TextRegion) => {
      const nextValue = edits[region.id];

      if (typeof nextValue !== "string" || nextValue === region.text) return;

      pdfPage.drawRectangle({
        x: region.x - 1,
        y: pageHeight - region.y - region.height - 1,
        width: region.width + 2,
        height: region.height + 3,
        color: rgb(1, 1, 1),
        opacity: 1
      });

      pdfPage.drawText(nextValue, {
        x: region.x,
        y: pageHeight - region.y - region.height * 0.88,
        size: region.fontSize,
        font,
        color: rgb(0.13, 0.1, 0.08),
        maxWidth: region.width
      });
    });
  });

  return pdfDocument.save();
}

export function downloadEditedPdf(bytes: Uint8Array, filename: string): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noreferrer";
  anchor.click();

  URL.revokeObjectURL(url);
}
