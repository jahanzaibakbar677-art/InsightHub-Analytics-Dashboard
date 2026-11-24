"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { toApiError } from "@/services/api-client";
import { downloadCsv, toCsv, type CsvColumn } from "@/utils/csv";

interface CsvExportOptions<T> {
  /** Loads the rows to export (usually a full, unpaginated API request). */
  load: () => Promise<readonly T[]>;
  columns: readonly CsvColumn<T>[];
  filename: string;
  /** Human-readable name used in toast messages, e.g. "Sales report". */
  label: string;
}

/** Fetch → convert to CSV → download, with loading state and toast feedback. */
export function useCsvExport() {
  const [isExporting, setIsExporting] = useState(false);

  const exportCsv = useCallback(async <T,>(options: CsvExportOptions<T>) => {
    setIsExporting(true);
    try {
      const rows = await options.load();
      if (rows.length === 0) {
        toast.info(`${options.label} has no rows for the selected filters.`);
        return;
      }
      downloadCsv(options.filename, toCsv(rows, options.columns));
      toast.success(`${options.label} exported`, {
        description: `${rows.length.toLocaleString("en-US")} rows saved to ${options.filename}`,
      });
    } catch (error) {
      toast.error(`Could not export ${options.label.toLowerCase()}`, {
        description: toApiError(error).message,
      });
    } finally {
      setIsExporting(false);
    }
  }, []);

  return { exportCsv, isExporting };
}
