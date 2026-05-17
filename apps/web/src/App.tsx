import { useEffect, useMemo, useReducer, useState } from "react";

import type { LoadedPdfDocument, LoadedPdfPage } from "@ai-pdf-editor/shared";

import { EmptyState } from "./components/EmptyState";
import { EditorToolbar } from "./components/EditorToolbar";
import { PdfViewport } from "./components/PdfViewport";
import { UnsupportedPdfNotice } from "./components/UnsupportedPdfNotice";
import { usePdfDocument } from "./hooks/usePdfDocument";
import {
  createInitialEditorState,
  editorReducer,
  getActivePage,
  getCurrentEditValue
} from "./state/editorStore";
import { buildEditedPdf, downloadEditedPdf } from "./lib/export/pdf";
import { UnsupportedPdfError } from "./lib/pdf/document";

function App() {
  const [state, dispatch] = useReducer(editorReducer, undefined, createInitialEditorState);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const { openDocument, loading, error, clearError } = usePdfDocument();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!pendingFile) return;

      dispatch({ type: "loading" });
      clearError();

      try {
        const nextDocument = await openDocument(pendingFile);
        if (cancelled) return;
        dispatch({ type: "documentLoaded", document: nextDocument });
      } catch (cause) {
        if (cancelled) return;

        if (cause instanceof UnsupportedPdfError) {
          dispatch({
            type: "documentUnsupported",
            message: cause.message,
            fileName: pendingFile.name
          });
          return;
        }

        dispatch({
          type: "documentFailed",
          message: cause instanceof Error ? cause.message : "Unable to open that PDF."
        });
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [clearError, openDocument, pendingFile]);

  const activePage: LoadedPdfPage | null = useMemo(() => getActivePage(state), [state]);
  const currentValue = useMemo(() => getCurrentEditValue(state), [state]);

  async function handleExport() {
    if (!state.document) return;

    const bytes = await buildEditedPdf(state.document, state.edits);
    downloadEditedPdf(bytes, `${state.document.fileName.replace(/\.pdf$/i, "")}-edited.pdf`);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true" />
          <div>
            <p className="eyebrow">Local-first PDF editing</p>
            <h1>AI PDF Editor</h1>
          </div>
        </div>

        <div className="topbar-actions">
          <label className="action" htmlFor="pdf-upload">
            {state.document ? "Replace PDF" : "Open PDF"}
          </label>
          <input
            key={fileInputKey}
            id="pdf-upload"
            type="file"
            accept="application/pdf"
            hidden
            onChange={(event) => setPendingFile(event.target.files?.[0] ?? null)}
          />
          <button
            className="action"
            type="button"
            onClick={() => {
              setPendingFile(null);
              dispatch({ type: "reset" });
              setFileInputKey((next) => next + 1);
            }}
          >
            Clear
          </button>
        </div>
      </header>

      <main className="workspace">
        <aside className="sidebar">
          <h2>Workflow</h2>
          <p>
            Open a selectable PDF, double-click a line of text, edit in place, then export a
            client-side copy.
          </p>
          <div className="hint-box">
            <p className="meta-line">
              Best results come from normal digital PDFs with a real text layer. Scanned pages
              are rejected early instead of pretending they are editable.
            </p>
          </div>
          <div className="hint-box">
            <p className="meta-line">
              Undo and redo stay local to this tab. Nothing is uploaded unless the user later
              chooses a server-side workflow.
            </p>
          </div>
        </aside>

        <section className="editor-surface">
          <EditorToolbar
            canUndo={state.history.length > 1}
            canRedo={state.future.length > 0}
            fileName={state.document?.fileName ?? null}
            loading={loading || state.status === "loading"}
            pageIndex={state.pageIndex}
            pageCount={state.document?.pageCount ?? 0}
            scale={state.scale}
            onUndo={() => dispatch({ type: "undo" })}
            onRedo={() => dispatch({ type: "redo" })}
            onPrevPage={() => dispatch({ type: "prevPage" })}
            onNextPage={() => dispatch({ type: "nextPage" })}
            onScaleChange={(nextScale) => dispatch({ type: "scale", scale: nextScale })}
            onExport={handleExport}
          />

          <div className="stage">
            {state.status === "empty" ? (
              <EmptyState onOpenPdf={() => document.getElementById("pdf-upload")?.click()} />
            ) : null}

            {state.status === "unsupported" ? (
              <UnsupportedPdfNotice
                fileName={state.fileName}
                onReset={() => {
                  setPendingFile(null);
                  dispatch({ type: "reset" });
                  setFileInputKey((next) => next + 1);
                }}
              />
            ) : null}

            {state.status === "ready" && activePage ? (
              <PdfViewport
                key={`${activePage.pageIndex}-${state.scale}`}
                activeRegionId={state.activeRegionId}
                currentValue={currentValue}
                document={state.document as LoadedPdfDocument}
                page={activePage}
                scale={state.scale}
                onActivateRegion={(region) => dispatch({ type: "activateRegion", regionId: region.id })}
                onCommitEdit={(region, nextValue) =>
                  dispatch({ type: "commitEdit", regionId: region.id, value: nextValue })
                }
                onPreviewEdit={(region, nextValue) =>
                  dispatch({ type: "previewEdit", regionId: region.id, value: nextValue })
                }
              />
            ) : null}

            {state.status === "error" ? (
              <div className="unsupported-state">
                <div className="dropzone">
                  <h2>Something went wrong</h2>
                  <p>{state.message ?? error ?? "The PDF could not be opened."}</p>
                </div>
              </div>
            ) : null}
          </div>

          <div className="status-bar">
            <span>
              <span className="status-strong">{state.document ? state.document.fileName : "No file loaded"}</span>
              {state.document && state.status === "ready"
                ? `, page ${state.pageIndex + 1} of ${state.document.pageCount}`
                : ""}
            </span>
            <span>
              Zoom: <span className="status-strong">{Math.round(state.scale * 100)}%</span>
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
