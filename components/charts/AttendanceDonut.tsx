"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { useMemo } from "react";

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function AttendanceDonut({
  data,
  centerValue,
  centerLabel,
}: {
  data: DonutSlice[];
  centerValue: string;
  centerLabel: string;
}) {
  const total = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data]);
  const nonEmpty = data.filter((d) => d.value > 0);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
      <div className="relative size-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={total > 0 ? nonEmpty : [{ label: "ว่าง", value: 1, color: "var(--border)" }]}
              dataKey="value"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={total > 0 ? 2 : 0}
              startAngle={90}
              endAngle={-270}
              stroke="var(--surface)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {(total > 0 ? nonEmpty : [{ color: "var(--border)" }]).map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="tnum font-display text-3xl font-bold text-ink">
            {centerValue}
          </span>
          <span className="text-xs text-muted">{centerLabel}</span>
        </div>
      </div>

      <ul className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-1">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2.5 text-sm">
            <span
              className="size-3 shrink-0 rounded-[3px]"
              style={{ background: d.color }}
              aria-hidden
            />
            <span className="flex-1 text-ink-2">{d.label}</span>
            <span className="tnum font-semibold text-ink">{d.value}</span>
            <span className="tnum w-11 text-right text-xs text-muted">
              {total > 0 ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
