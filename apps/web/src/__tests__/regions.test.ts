import { describe, expect, it } from "vitest";

import { clampPage, detectUnsupportedPdf, mapTextItemsToRegions } from "../lib/pdf/regions";

describe("pdf regions", () => {
  it("clamps page indexes into range", () => {
    expect(clampPage(-1, 5)).toBe(0);
    expect(clampPage(2, 5)).toBe(2);
    expect(clampPage(9, 5)).toBe(4);
  });

  it("detects unsupported text layers", () => {
    expect(
      detectUnsupportedPdf([
        { str: "   ", transform: [1, 0, 0, 1, 0, 0], width: 10, height: 10 }
      ])
    ).toBe(true);
    expect(
      detectUnsupportedPdf([
        { str: "Hello", transform: [1, 0, 0, 1, 0, 0], width: 10, height: 10 }
      ])
    ).toBe(false);
  });

  it("maps pdf text items to top-left regions", () => {
    const regions = mapTextItemsToRegions({
      pageHeight: 100,
      pageIndex: 2,
      items: [
        {
          str: "Hello",
          transform: [1, 0, 0, 1, 18, 34],
          width: 42,
          height: 12
        }
      ]
    });

    expect(regions).toEqual([
      {
        id: "page-2-region-0",
        pageIndex: 2,
        text: "Hello",
        x: 18,
        y: 54,
        width: 42,
        height: 12,
        fontSize: 12
      }
    ]);
  });
});
