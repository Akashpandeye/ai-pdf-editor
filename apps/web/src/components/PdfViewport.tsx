import { useEffect, useRef, useState } from "react";

import type { LoadedPdfDocument, LoadedPdfPage, TextRegion } from "@ai-pdf-editor/shared";

import { renderPageToCanvas } from "../lib/pdf/document";

type PdfViewportProps = {
  document: LoadedPdfDocument;
  page: LoadedPdfPage;
  scale: number;
  activeRegionId: string | null;
  currentValue: string;
  onActivateRegion: (region: TextRegion) => void;
  onPreviewEdit: (region: TextRegion, nextValue: string) => void;
  onCommitEdit: (region: TextRegion, nextValue: string) => void;
};

export function PdfViewport({
  document: _document,
  page,
  scale,
  activeRegionId,
  currentValue,
  onActivateRegion,
  onPreviewEdit,
  onCommitEdit
}: PdfViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [draftValue, setDraftValue] = useState(currentValue);

  useEffect(() => {
    setDraftValue(currentValue);
  }, [currentValue, activeRegionId]);

  useEffect(() => {
    void renderPageToCanvas(page.page, canvasRef.current, scale);
  }, [page.page, scale]);

  const width = Math.max(1, page.width * scale);
  const height = Math.max(1, page.height * scale);

  return (
    <div className="pdf-page" style={{ width }}>
      <canvas ref={canvasRef} className="pdf-canvas" />
      <div className="region-layer" style={{ width, height }}>
        {page.textRegions.map((region) => {
          const isActive = activeRegionId === region.id;
          const left = region.x * scale;
          const top = region.y * scale;
          const regionWidth = Math.max(region.width * scale, 18);
          const regionHeight = Math.max(region.height * scale, 18);

          if (isActive) {
            return (
              <textarea
                key={region.id}
                className="region-editor"
                style={{
                  left,
                  top,
                  width: regionWidth,
                  height: regionHeight,
                  fontSize: Math.max(12, region.fontSize * scale)
                }}
                value={draftValue}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setDraftValue(nextValue);
                  onPreviewEdit(region, nextValue);
                }}
                onBlur={() => onCommitEdit(region, draftValue)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.currentTarget.blur();
                  }
                }}
              />
            );
          }

          return (
            <button
              key={region.id}
              type="button"
              className="region-hit"
              style={{
                left,
                top,
                width: regionWidth,
                height: regionHeight
              }}
              onDoubleClick={() => {
                setDraftValue(currentValue);
                onActivateRegion(region);
              }}
              aria-label={`Edit text region: ${region.text}`}
            >
              {region.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
