export type PdfPoint = {
  x: number;
  y: number;
};

export type PdfTextItem = {
  str: string;
  transform: [number, number, number, number, number, number];
  width: number;
  height: number;
};

export type PdfPageLike = {
  getViewport: (options: { scale: number }) => { width: number; height: number };
  getTextContent: () => Promise<{ items: PdfTextItem[] }>;
  render: (options: {
    canvasContext: CanvasRenderingContext2D;
    viewport: { width: number; height: number };
  }) => { promise: Promise<void> };
};

export type TextRegion = {
  id: string;
  pageIndex: number;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
};

export type LoadedPdfPage = {
  pageIndex: number;
  width: number;
  height: number;
  page: PdfPageLike;
  textRegions: TextRegion[];
};

export type LoadedPdfDocument = {
  fileName: string;
  sourceBytes: Uint8Array;
  pageCount: number;
  pages: LoadedPdfPage[];
};

export type EditorSnapshot = {
  edits: Record<string, string>;
  history: Array<Record<string, string>>;
  future: Array<Record<string, string>>;
};

export const sharedAppMeta = {
  appName: "AI PDF Editor",
  workspaceName: "@ai-pdf-editor/shared"
} as const;
