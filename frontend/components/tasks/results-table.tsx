"use client";

/**
 * components/tasks/results-table.tsx
 *
 * Renders an extracted `TaskResult` as a premium glass data table with an
 * optional header (summary + row count + export buttons). New rows animate in
 * as they stream from the live executor.
 */

import * as React from "react";
import { motion } from "framer-motion";
import { Database, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import type { TaskResult } from "@/types";
import { ExportButtons } from "@/components/tasks/export-buttons";

export interface ResultsTableProps {
  result: TaskResult | null | undefined;
  /** Used to name exported files. */
  filenameBase?: string;
  /** Hide the export buttons row (e.g. when a parent renders its own). */
  hideExport?: boolean;
  /** Hide the summary banner. */
  hideSummary?: boolean;
  /** Max body height before the table scrolls. */
  maxHeight?: number | string;
  className?: string;
  emptyLabel?: string;
}

export function ResultsTable({
  result,
  filenameBase,
  hideExport = false,
  hideSummary = false,
  maxHeight = 360,
  className,
  emptyLabel = "No data extracted yet.",
}: ResultsTableProps) {
  const hasData = !!result && result.columns.length > 0 && result.rows.length > 0;

  if (!hasData) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 bg-white/[0.02] py-10 text-center",
          className
        )}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-500/10 text-violet-300">
          <Database className="h-5 w-5" />
        </div>
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      </div>
    );
  }

  const { columns, rows, summary } = result!;

  return (
    <div className={cn("space-y-3", className)}>
      {(summary && !hideSummary) || !hideExport ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          {summary && !hideSummary ? (
            <div className="flex items-start gap-2 rounded-xl border border-violet-500/20 bg-violet-500/[0.06] px-3 py-2">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
              <p className="text-sm text-violet-100/90">{summary}</p>
            </div>
          ) : (
            <span />
          )}
          {!hideExport ? (
            <ExportButtons result={result} filenameBase={filenameBase} />
          ) : null}
        </div>
      ) : null}

      <div
        className="scrollbar-thin overflow-auto rounded-xl border border-white/[0.06]"
        style={{ maxHeight }}
      >
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-secondary/80 backdrop-blur">
              <th className="border-b border-white/[0.06] px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                #
              </th>
              {columns.map((col) => (
                <th
                  key={col}
                  className="border-b border-white/[0.06] px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.3) }}
                className="group transition-colors hover:bg-white/[0.03]"
              >
                <td className="border-b border-white/[0.04] px-3 py-2.5 text-xs text-muted-foreground">
                  {i + 1}
                </td>
                {columns.map((col) => (
                  <td
                    key={col}
                    className="border-b border-white/[0.04] px-3 py-2.5 text-foreground/90"
                  >
                    {formatCell(row[col])}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing <span className="font-medium text-foreground/80">{rows.length}</span>{" "}
        {rows.length === 1 ? "row" : "rows"} across{" "}
        <span className="font-medium text-foreground/80">{columns.length}</span>{" "}
        {columns.length === 1 ? "column" : "columns"}.
      </p>
    </div>
  );
}

/** Render a cell value, lightly styling common yes/no + url-ish values. */
function formatCell(value: unknown): React.ReactNode {
  if (value === null || value === undefined || value === "") {
    return <span className="text-muted-foreground/60">—</span>;
  }
  const str = String(value);
  const lower = str.toLowerCase();
  if (lower === "yes" || lower === "true" || lower === "in stock") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">
        {str}
      </span>
    );
  }
  if (lower === "no" || lower === "false" || lower === "out of stock") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-500/15 px-2 py-0.5 text-xs font-medium text-red-300">
        {str}
      </span>
    );
  }
  if (lower === "new") {
    return (
      <span className="inline-flex items-center rounded-full bg-violet-500/15 px-2 py-0.5 text-xs font-medium text-violet-300">
        {str}
      </span>
    );
  }
  return str;
}

export default ResultsTable;
