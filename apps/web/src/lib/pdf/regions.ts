import type { PdfTextItem, TextRegion } from "@ai-pdf-editor/shared";

export function clampPage(pageIndex: number, pageCount: number): number {
  if (pageCount <= 0) return 0;
  return Math.min(pageCount - 1, Math.max(0, pageIndex));
}

export function detectUnsupportedPdf(items: PdfTextItem[]): boolean {
  return items.every((item) => item.str.trim().length === 0);
}

export function mapTextItemsToRegions(options: {
  pageHeight: number;
  pageIndex: number;
  items: PdfTextItem[];
}): TextRegion[] {
  const { items, pageHeight, pageIndex } = options;

  return items
    .map((item, index) => {
      const text = item.str.trim();

      if (!text) return null;

      const [, , , , left, baselineY] = item.transform;
      const width = Math.max(item.width, 1);
      const height = Math.max(item.height, 1);
      const top = Math.max(0, pageHeight - baselineY - height);

      return {
        id: `page-${pageIndex}-region-${index}`,
        pageIndex,
        text,
        x: left,
        y: top,
        width,
        height,
        fontSize: Math.max(10, height)
      };
    })
    .filter((region): region is TextRegion => region !== null);
}
