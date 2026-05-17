type EditorToolbarProps = {
  canUndo: boolean;
  canRedo: boolean;
  fileName: string | null;
  loading: boolean;
  pageIndex: number;
  pageCount: number;
  scale: number;
  onUndo: () => void;
  onRedo: () => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onScaleChange: (nextScale: number) => void;
  onExport: () => void;
};

export function EditorToolbar({
  canUndo,
  canRedo,
  fileName,
  loading,
  pageIndex,
  pageCount,
  scale,
  onUndo,
  onRedo,
  onPrevPage,
  onNextPage,
  onScaleChange,
  onExport
}: EditorToolbarProps) {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <span className="pill">{loading ? "Opening PDF..." : fileName ?? "No document"}</span>
        <span className="pill">
          Page {pageCount > 0 ? pageIndex + 1 : 0} / {pageCount}
        </span>
      </div>

      <div className="toolbar-group">
        <button className="action" type="button" onClick={onPrevPage} disabled={pageCount === 0}>
          Prev
        </button>
        <button className="action" type="button" onClick={onNextPage} disabled={pageCount === 0}>
          Next
        </button>
        <button className="action" type="button" onClick={() => onScaleChange(scale - 0.1)}>
          Zoom -
        </button>
        <span className="pill">{Math.round(scale * 100)}%</span>
        <button className="action" type="button" onClick={() => onScaleChange(scale + 0.1)}>
          Zoom +
        </button>
      </div>

      <div className="toolbar-group">
        <button className="action" type="button" onClick={onUndo} disabled={!canUndo}>
          Undo
        </button>
        <button className="action" type="button" onClick={onRedo} disabled={!canRedo}>
          Redo
        </button>
        <button className="action primary" type="button" onClick={onExport} disabled={pageCount === 0}>
          Export
        </button>
      </div>
    </div>
  );
}
