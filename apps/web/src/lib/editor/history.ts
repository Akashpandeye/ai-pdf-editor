import type { EditorSnapshot } from "@ai-pdf-editor/shared";

export function createSnapshot(edits: Record<string, string>): Record<string, string> {
  return { ...edits };
}

export function snapshotsEqual(left: Record<string, string>, right: Record<string, string>): boolean {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);

  if (leftKeys.length !== rightKeys.length) return false;

  return leftKeys.every((key) => right[key] === left[key]);
}

export function commitSnapshot(state: EditorSnapshot, edits: Record<string, string>): EditorSnapshot {
  const nextSnapshot = createSnapshot(edits);
  const currentSnapshot = state.history[state.history.length - 1] ?? {};

  if (snapshotsEqual(currentSnapshot, nextSnapshot)) {
    return {
      edits: nextSnapshot,
      history: state.history,
      future: []
    };
  }

  return {
    edits: nextSnapshot,
    history: [...state.history, nextSnapshot],
    future: []
  };
}

export function undoSnapshot(state: EditorSnapshot): EditorSnapshot {
  if (state.history.length <= 1) return state;

  const nextHistory = state.history.slice(0, -1);
  const nextEdits = nextHistory[nextHistory.length - 1] ?? {};

  return {
    edits: createSnapshot(nextEdits),
    history: nextHistory,
    future: [createSnapshot(state.edits), ...state.future]
  };
}

export function redoSnapshot(state: EditorSnapshot): EditorSnapshot {
  const [nextFuture, ...rest] = state.future;

  if (!nextFuture) return state;

  return {
    edits: createSnapshot(nextFuture),
    history: [...state.history, createSnapshot(nextFuture)],
    future: rest
  };
}
