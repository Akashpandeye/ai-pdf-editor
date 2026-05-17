type EmptyStateProps = {
  onOpenPdf: () => void;
};

export function EmptyState({ onOpenPdf }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="dropzone">
        <h2>Edit a PDF like a document, not a demo.</h2>
        <p>
          Open a normal digital PDF, double-click a line of selectable text, edit in place, and
          export the result locally.
        </p>
        <div className="dropzone-actions">
          <button className="action primary" type="button" onClick={onOpenPdf}>
            Open PDF
          </button>
          <span className="pill">Browser-side only</span>
          <span className="pill">Undo and redo</span>
        </div>
      </div>
    </div>
  );
}
