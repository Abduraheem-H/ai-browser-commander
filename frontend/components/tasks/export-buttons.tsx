"use client";

/**
 * components/tasks/export-buttons.tsx
 *
 * Client-side exporters for an extracted `TaskResult`. No backend round-trip —
 * everything is generated from the in-memory columns/rows and downloaded via a
 * Blob + anchor click.
 *
 *  - CSV   -> RFC-4180-ish .csv
 *  - JSON  -> pretty-printed .json
 *  - Excel -> SpreadsheetML / HTML-table .xls blob (opens cleanly in Excel,
 *             Numbers, and Google Sheets). A real .xlsx writer can replace this
 *             later, but this is dependency-free and works everywhere.
 */

import * as React from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { TaskResult } from "@/types";

/* ------------------------------------------------------------------ */
/* Pure builders (exported so other slices — e.g. Results page — reuse) */
/* ------------------------------------------------------------------ */

function cell(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

/** Build an RFC-4180 CSV string from columns + rows. */
export function toCSV(columns: string[], rows: Record<string, unknown>[]): string {
  const escape = (raw: string) => {
    if (/[",\n\r]/.test(raw)) {
      return `"${raw.replace(/"/g, '""')}"`;
    }
    return raw;
  };
  const header = columns.map((c) => escape(cell(c))).join(",");
  const body = rows
    .map((row) => columns.map((c) => escape(cell(row[c]))).join(","))
    .join("\r\n");
  return body ? `${header}\r\n${body}` : header;
}

/** Build a pretty JSON string ({ columns, rows }). */
export function toJSON(columns: string[], rows: Record<string, unknown>[]): string {
  return JSON.stringify({ columns, rows }, null, 2);
}

/** Build an HTML-table SpreadsheetML blob string Excel opens natively. */
export function toXLSX(columns: string[], rows: Record<string, unknown>[]): string {
  const esc = (raw: string) =>
    raw
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const head = `<tr>${columns
    .map((c) => `<th style="background:#ede9fe;font-weight:600">${esc(cell(c))}</th>`)
    .join("")}</tr>`;
  const body = rows
    .map(
      (row) =>
        `<tr>${columns.map((c) => `<td>${esc(cell(row[c]))}</td>`).join("")}</tr>`
    )
    .join("");
  return [
    `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">`,
    `<head><meta charset="UTF-8" /></head>`,
    `<body><table border="1">${head}${body}</table></body></html>`,
  ].join("");
}

/** Trigger a browser download for an arbitrary string payload. */
export function downloadBlob(content: string, filename: string, mime: string) {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Give the browser a tick before revoking so the download starts.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeName(base: string): string {
  return (base || "task-result")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export interface ExportButtonsProps {
  result: TaskResult | null | undefined;
  /** Used to name the downloaded file. */
  filenameBase?: string;
  size?: "sm" | "default";
  className?: string;
}

export function ExportButtons({
  result,
  filenameBase = "task-result",
  size = "sm",
  className,
}: ExportButtonsProps) {
  const disabled = !result || !result.columns?.length || !result.rows?.length;
  const base = safeName(filenameBase);

  const exportCSV = () => {
    if (!result) return;
    downloadBlob(toCSV(result.columns, result.rows), `${base}.csv`, "text/csv;charset=utf-8");
    toast.success("Exported CSV");
  };

  const exportJSON = () => {
    if (!result) return;
    downloadBlob(
      toJSON(result.columns, result.rows),
      `${base}.json`,
      "application/json;charset=utf-8"
    );
    toast.success("Exported JSON");
  };

  const exportExcel = () => {
    if (!result) return;
    downloadBlob(
      toXLSX(result.columns, result.rows),
      `${base}.xls`,
      "application/vnd.ms-excel;charset=utf-8"
    );
    toast.success("Exported Excel");
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button
        variant="outline"
        size={size}
        onClick={exportCSV}
        disabled={disabled}
        title="Export as CSV"
      >
        <FileText className="text-emerald-400" />
        CSV
      </Button>
      <Button
        variant="outline"
        size={size}
        onClick={exportExcel}
        disabled={disabled}
        title="Export as Excel"
      >
        <FileSpreadsheet className="text-green-400" />
        Excel
      </Button>
      <Button
        variant="outline"
        size={size}
        onClick={exportJSON}
        disabled={disabled}
        title="Export as JSON"
      >
        <Download className="text-blue-400" />
        JSON
      </Button>
    </div>
  );
}

export default ExportButtons;
