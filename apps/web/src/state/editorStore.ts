import type { EditorSnapshot, LoadedPdfDocument, LoadedPdfPage, TextRegion } from "@ai-pdf-editor/shared";

import { commitSnapshot, redoSnapshot, undoSnapshot } from "../lib/editor/history";
import { clampPageIndex } from "../lib/pdf/document";

export type EditorStatus = "empty" | "loading" | "ready" | "unsupported" | "error";

export type EditorState = EditorSnapshot & {
  status: EditorStatus;
  message: string | null;
  fileName: string | null;
  document: LoadedPdfDocument | null;
  pageIndex: number;
  scale: number;
  activeRegionId: string | null;
};

export type EditorAction =
  | { type: "reset" }
  | { type: "loading" }
  | { type: "documentLoaded"; document: LoadedPdfDocument }
  | { type: "documentUnsupported"; message: string; fileName: string }
  | { type: "documentFailed"; message: string }
  | { type: "prevPage" }
  | { type: "nextPage" }
  | { type: "scale"; scale: number }
  | { type: "activateRegion"; regionId: string | null }
  | { type: "previewEdit"; regionId: string; value: string }
  | { type: "commitEdit"; regionId: string; value: string }
  | { type: "undo" }
  | { type: "redo" };

export function createInitialEditorState(): EditorState {
  return {
    status: "empty",
    message: null,
    fileName: null,
    document: null,
    pageIndex: 0,
    scale: 1.2,
    activeRegionId: null,
    edits: {},
    history: [{}],
    future: []
  };
}

function hasDifferentValue(left: Record<string, string>, right: Record<string, string>): boolean {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);

  if (leftKeys.length !== rightKeys.length) return true;

  return leftKeys.some((key) => left[key] !== right[key]);
}

function normalizeActiveRegion(
  document: LoadedPdfDocument | null,
  pageIndex: number,
  regionId: string | null
): string | null {
  if (!document) return null;
  const page = document.pages[pageIndex];
  if (!page) return null;
  return page.textRegions.some((region) => region.id === regionId) ? regionId : null;
}

export function getActivePage(state: EditorState): LoadedPdfPage | null {
  if (!state.document) return null;
  return state.document.pages[state.pageIndex] ?? null;
}

export function getRegionById(state: EditorState, regionId: string): TextRegion | null {
  const page = state.document?.pages.find((nextPage) =>
    nextPage.textRegions.some((region) => region.id === regionId)
  );

  if (!page) return null;
  return page.textRegions.find((region) => region.id === regionId) ?? null;
}

export function getCurrentEditValue(state: EditorState): string {
  if (!state.activeRegionId) return "";
  return state.edits[state.activeRegionId] ?? "";
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "reset":
      return createInitialEditorState();
    case "loading":
      return {
        ...state,
        status: "loading",
        message: null
      };
    case "documentLoaded":
      return {
        ...state,
        status: "ready",
        message: null,
        fileName: action.document.fileName,
        document: action.document,
        pageIndex: 0,
        scale: state.scale,
        activeRegionId: null,
        edits: {},
        history: [{}],
        future: []
      };
    case "documentUnsupported":
      return {
        ...createInitialEditorState(),
        status: "unsupported",
        message: action.message,
        fileName: action.fileName
      };
    case "documentFailed":
      return {
        ...createInitialEditorState(),
        status: "error",
        message: action.message
      };
    case "prevPage":
      return {
        ...state,
        pageIndex: clampPageIndex(state.pageIndex - 1, state.document?.pageCount ?? 0),
        activeRegionId: normalizeActiveRegion(state.document, state.pageIndex - 1, state.activeRegionId)
      };
    case "nextPage":
      return {
        ...state,
        pageIndex: clampPageIndex(state.pageIndex + 1, state.document?.pageCount ?? 0),
        activeRegionId: normalizeActiveRegion(state.document, state.pageIndex + 1, state.activeRegionId)
      };
    case "scale":
      return {
        ...state,
        scale: Math.max(0.7, Math.min(2.2, action.scale))
      };
    case "activateRegion":
      return {
        ...state,
        activeRegionId: action.regionId
      };
    case "previewEdit":
      return {
        ...state,
        activeRegionId: action.regionId,
        edits: {
          ...state.edits,
          [action.regionId]: action.value
        }
      };
    case "commitEdit": {
      const nextEdits = {
        ...state.edits,
        [action.regionId]: action.value
      };

      const nextState = commitSnapshot(state, nextEdits);
      return {
        ...state,
        edits: nextState.edits,
        history: nextState.history,
        future: nextState.future,
        activeRegionId: action.regionId,
        message: hasDifferentValue(state.edits, nextEdits) ? null : state.message
      };
    }
    case "undo": {
      const nextState = undoSnapshot(state);
      return {
        ...state,
        edits: nextState.edits,
        history: nextState.history,
        future: nextState.future,
        activeRegionId: null
      };
    }
    case "redo": {
      const nextState = redoSnapshot(state);
      return {
        ...state,
        edits: nextState.edits,
        history: nextState.history,
        future: nextState.future,
        activeRegionId: null
      };
    }
    default:
      return state;
  }
}
