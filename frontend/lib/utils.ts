import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind class names safely (dedupes conflicting utilities).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Human-friendly relative time, e.g. "just now", "5m ago", "3h ago",
 * "2d ago", or a short date for older items. Accepts a Date, ISO string,
 * or epoch milliseconds.
 */
export function formatRelativeTime(date: Date | string | number | null | undefined): string {
  if (date === null || date === undefined || date === "") return "—";
  const d = date instanceof Date ? date : new Date(date);
  const ms = d.getTime();
  if (Number.isNaN(ms)) return "—";

  const now = Date.now();
  const diff = now - ms;
  const seconds = Math.round(diff / 1000);
  const absSeconds = Math.abs(seconds);

  if (absSeconds < 45) return "just now";

  const minutes = Math.round(absSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(absSeconds / 3600);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(absSeconds / 86400);
  if (days < 7) return `${days}d ago`;

  const weeks = Math.round(days / 7);
  if (weeks < 5) return `${weeks}w ago`;

  // Fall back to a compact date for anything older.
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/**
 * Format a duration given in seconds, e.g. "0s", "45s", "2m 30s", "1h 5m".
 */
export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return "0s";
  const total = Math.max(0, Math.round(seconds));

  if (total < 60) return `${total}s`;

  const minutes = Math.floor(total / 60);
  const remSeconds = total % 60;

  if (minutes < 60) {
    return remSeconds > 0 ? `${minutes}m ${remSeconds}s` : `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  return remMinutes > 0 ? `${hours}h ${remMinutes}m` : `${hours}h`;
}

/**
 * Compact number formatting, e.g. 1284 -> "1.28K", 1_500_000 -> "1.5M".
 */
export function formatNumber(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "0";
  const abs = Math.abs(n);

  if (abs < 1000) {
    // Keep integers clean; show up to 1 decimal for fractional values.
    return Number.isInteger(n) ? `${n}` : `${Math.round(n * 10) / 10}`;
  }

  if (abs < 1_000_000) {
    return `${trimZero(n / 1000)}K`;
  }

  if (abs < 1_000_000_000) {
    return `${trimZero(n / 1_000_000)}M`;
  }

  return `${trimZero(n / 1_000_000_000)}B`;
}

function trimZero(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  // Drop trailing ".0" / ".00" for tidy output.
  return `${parseFloat(rounded.toFixed(2))}`;
}
