import { describe, expect, it } from "vitest";

import { commitSnapshot, redoSnapshot, undoSnapshot } from "../lib/editor/history";

describe("editor history", () => {
  it("commits edits as snapshots", () => {
    const next = commitSnapshot({ edits: {}, history: [{}], future: [] }, { title: "One" });

    expect(next.edits).toEqual({ title: "One" });
    expect(next.history).toEqual([{}, { title: "One" }]);
    expect(next.future).toEqual([]);
  });

  it("undoes and redoes snapshots", () => {
    const initial: {
      edits: Record<string, string>;
      history: Record<string, string>[];
      future: Record<string, string>[];
    } = {
      edits: { title: "Two" },
      history: [{}, { title: "One" }, { title: "Two" }],
      future: []
    };
    const undone = undoSnapshot(initial);

    expect(undone.edits).toEqual({ title: "One" });
    expect(undone.history).toEqual([{}, { title: "One" }]);
    expect(undone.future).toEqual([{ title: "Two" }]);

    const redone = redoSnapshot(undone);
    expect(redone.edits).toEqual({ title: "Two" });
    expect(redone.history).toEqual([{}, { title: "One" }, { title: "Two" }]);
    expect(redone.future).toEqual([]);
  });
});
