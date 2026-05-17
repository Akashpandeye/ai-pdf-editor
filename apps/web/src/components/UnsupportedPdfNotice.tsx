type UnsupportedPdfNoticeProps = {
  fileName: string | null;
  onReset: () => void;
};

export function UnsupportedPdfNotice({ fileName, onReset }: UnsupportedPdfNoticeProps) {
  return (
    <div className="unsupported-state">
      <div className="dropzone">
        <h2>This PDF cannot be edited inline.</h2>
        <p>
          {fileName ? `${fileName} ` : ""}
          does not expose a usable text layer. Try a normal digital PDF with selectable text.
        </p>
        <div className="dropzone-actions">
          <button className="action primary" type="button" onClick={onReset}>
            Choose another file
          </button>
        </div>
      </div>
    </div>
  );
}
