"use client";

import * as React from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

import { cn } from "@/lib/utils";

export interface SparklineProps {
  /** Series of numeric values to plot. */
  data: number[];
  /** Stroke / fill base color (any CSS color). Defaults to violet. */
  color?: string;
  /** Height in pixels. Defaults to 40. */
  height?: number;
  className?: string;
}

/**
 * Tiny gradient area sparkline for stat cards and system-status rows.
 * Renders nothing meaningful when given no data (a flat baseline).
 */
export function Sparkline({
  data,
  color = "#8b5cf6",
  height = 40,
  className,
}: SparklineProps) {
  // Stable, unique gradient id per instance so multiple sparklines don't clash.
  const gradientId = React.useId().replace(/[:]/g, "");

  const chartData = (data && data.length > 0 ? data : [0, 0]).map(
    (value, index) => ({ index, value })
  );

  return (
    <div className={cn("w-full", className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
