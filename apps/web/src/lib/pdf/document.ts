import { getDocument } from "pdfjs-dist";

import type { LoadedPdfDocument, LoadedPdfPage, PdfPageLike, TextRegion } from "@ai-pdf-editor/shared";

import { clampPage, mapTextItemsToRegions } from "./regions";

export class UnsupportedPdfError extends Error {
  constructor(message = "This PDF does not expose a usable text layer.") {
    super(message);
    this.name = "UnsupportedPdfError";
  }
}

export async function loadPdfDocument(file: File): Promise<LoadedPdfDocument> {
  const sourceBytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask: any = getDocument({ data: sourceBytes });
  const pdfDocument = await loadingTask.promise;
  const pageCount = pdfDocument.numPages as number;
  const pages: LoadedPdfPage[] = [];

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const page: PdfPageLike = (await pdfDocument.getPage(pageIndex + 1)) as PdfPageLike;
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();
    const textRegions = mapTextItemsToRegions({
      pageHeight: viewport.height,
      pageIndex,
      items: textContent.items
    });

    pages.push({
      pageIndex,
      width: viewport.width,
      height: viewport.height,
      page,
      textRegions
    });
  }

  if (pages.every((page) => page.textRegions.length === 0)) {
    throw new UnsupportedPdfError();
  }

  return {
    fileName: file.name,
    sourceBytes,
    pageCount,
    pages
  };
}

export async function renderPageToCanvas(page: PdfPageLike, canvas: HTMLCanvasElement | null, scale: number) {
  if (!canvas) return;

  const viewport = page.getViewport({ scale });
  const context = canvas.getContext("2d");

  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);

  if (!context) return;

  await page.render({ canvasContext: context, viewport }).promise;
}

export function clampPageIndex(pageIndex: number, pageCount: number): number {
  return clampPage(pageIndex, pageCount);
}
