// Chart only — SVG line chart, data comes from parent
import { useState } from "react";

export type UtilisationFilter = "week" | "month" | "all";

export interface UtilisationDataPoint {
  label: string;
  value: number;
}

interface VenueUtilisationChartProps {
  data?: Partial<Record<UtilisationFilter, UtilisationDataPoint[]>>;
  title?: string;
}

// Simple fallback
const SAMPLE: Record<UtilisationFilter, UtilisationDataPoint[]> = {
  week: [
    { label: "Mon", value: 3 },
    { label: "Tue", value: 6 },
    { label: "Wed", value: 2 },
    { label: "Thu", value: 8 },
    { label: "Fri", value: 5 },
    { label: "Sat", value: 11 },
    { label: "Sun", value: 7 },
  ],
  month: [
    { label: "W1", value: 14 },
    { label: "W2", value: 20 },
    { label: "W3", value: 16 },
    { label: "W4", value: 24 },
  ],
  all: [
    { label: "Jan", value: 20 },
    { label: "Feb", value: 28 },
    { label: "Mar", value: 15 },
    { label: "Apr", value: 34 },
    { label: "May", value: 27 },
    { label: "Jun", value: 42 },
  ],
};

const W = 400;
const H = 90;
const PAD_X = 28;
const PAD_Y = 10;
const CHART_W = W - PAD_X * 2;
const CHART_H = H - PAD_Y * 2;

export default function VenueUtilisationChart({
  data,
  title = "Venue utilisation",
}: VenueUtilisationChartProps) {
  const [filter, setFilter] = useState<UtilisationFilter>("month");

  // Data comes from parent, fall back to sample
  const source = data ?? SAMPLE;
  const points = source[filter] ?? SAMPLE[filter];
  const max = Math.max(...points.map((d) => d.value), 1);
  const n = points.length;

  if (n === 0) {
    // Show empty chart
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
        <p className="text-xs text-gray-400 text-center py-8">No data yet.</p>
      </div>
    );
  }

  // Map data to SVG coordinates
  const coords = points.map((d, i) => ({
    x: PAD_X + (i / Math.max(n - 1, 1)) * CHART_W,
    y: PAD_Y + CHART_H - (d.value / max) * CHART_H,
    label: d.label,
    value: d.value,
  }));

  const polylinePoints = coords.map((p) => `${p.x},${p.y}`).join(" ");

  // Area fill path
  const areaPath = [
    `M ${coords[0].x},${PAD_Y + CHART_H}`,
    ...coords.map((p) => `L ${p.x},${p.y}`),
    `L ${coords[n - 1].x},${PAD_Y + CHART_H}`,
    "Z",
  ].join(" ");

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>

        {/* Time filter */}
        <div className="flex gap-1">
          {(["week", "month", "all"] as UtilisationFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                filter === f
                  ? "bg-blue-600 text-white border-blue-600"
                  : "text-gray-500 border-gray-200 hover:border-blue-400 hover:text-blue-600"
              }`}
            >
              {f === "all" ? "All time" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* SVG line chart */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height: "90px" }}
        preserveAspectRatio="none"
      >
        {/* Grid lines */}
        {[0, 0.5, 1].map((pct) => (
          <line
            key={pct}
            x1={PAD_X}
            y1={PAD_Y + CHART_H * (1 - pct)}
            x2={W - PAD_X}
            y2={PAD_Y + CHART_H * (1 - pct)}
            stroke="#f3f4f6"
            strokeWidth="1"
          />
        ))}

        {/* Area fill */}
        <path d={areaPath} fill="#3b82f6" fillOpacity="0.08" />

        {/* Line */}
        {n > 1 && (
          <polyline
            points={polylinePoints}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Data points */}
        {coords.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={3} fill="#3b82f6" />
        ))}
      </svg>

      {/* X-axis labels */}
      <div className="flex justify-between mt-1">
        {coords.map((p) => (
          <span key={p.label} className="text-[10px] text-gray-400">
            {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}
