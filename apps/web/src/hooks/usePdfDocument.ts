import { useCallback, useState } from "react";

import type { LoadedPdfDocument } from "@ai-pdf-editor/shared";

import { loadPdfDocument, UnsupportedPdfError } from "../lib/pdf/document";

export function usePdfDocument() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openDocument = useCallback(async (file: File): Promise<LoadedPdfDocument> => {
    setLoading(true);
    setError(null);

    try {
      return await loadPdfDocument(file);
    } catch (cause) {
      if (cause instanceof UnsupportedPdfError) {
        setError(cause.message);
      } else {
        setError(cause instanceof Error ? cause.message : "Unable to open the selected PDF.");
      }
      throw cause;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    loading,
    error,
    openDocument,
    clearError
  };
}
