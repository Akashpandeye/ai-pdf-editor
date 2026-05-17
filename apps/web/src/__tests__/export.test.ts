import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";

import { buildEditedPdf, downloadEditedPdf } from "../lib/export/pdf";
import type { LoadedPdfDocument } from "@ai-pdf-editor/shared";

describe("pdf export", () => {
  beforeEach(() => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(document, "createElement").mockImplementation((tagName) => {
      if (tagName !== "a") {
        return document.createElementNS("http://www.w3.org/1999/xhtml", tagName);
      }

      return {
        href: "",
        download: "",
        rel: "",
        click: vi.fn()
      } as unknown as HTMLAnchorElement;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("builds a downloadable edited pdf", async () => {
    const source = await PDFDocument.create();
    source.addPage([200, 200]);

    const bytes = await source.save();
    const document: LoadedPdfDocument = {
      fileName: "example.pdf",
      sourceBytes: bytes,
      pageCount: 1,
      pages: [
        {
          pageIndex: 0,
          width: 200,
          height: 200,
          page: {
            getViewport: ({ scale }) => ({ width: 200 * scale, height: 200 * scale }),
            getTextContent: async () => ({ items: [] }),
            render: () => ({ promise: Promise.resolve() })
          },
          textRegions: [
            {
              id: "page-0-region-0",
              pageIndex: 0,
              text: "Hello",
              x: 20,
              y: 24,
              width: 50,
              height: 14,
              fontSize: 12
            }
          ]
        }
      ]
    };

    const edited = await buildEditedPdf(document, { "page-0-region-0": "Hi" });

    expect(edited.length).toBeGreaterThan(0);
  });

  it("downloads a generated pdf blob", () => {
    const click = vi.fn();
    const anchor = {
      href: "",
      download: "",
      rel: "",
      click
    } as unknown as HTMLAnchorElement;

    vi.mocked(document.createElement).mockReturnValue(anchor);

    downloadEditedPdf(new Uint8Array([1, 2, 3]), "example.pdf");

    expect(click).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });
});
