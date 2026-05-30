// Chart only — SVG donut, data comes from parent

export interface ActiveHirerItem {
  name: string;
  count: number;
}

interface ActiveHirersChartProps {
  hirers?: ActiveHirerItem[];
  title?: string;
}

// Simple fallback
const SAMPLE: ActiveHirerItem[] = [
  { name: "Alice", count: 15 },
  { name: "Bob", count: 10 },
  { name: "Carol", count: 8 },
  { name: "Dave", count: 5 },
];

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

const R = 40;
const CX = 55;
const CY = 55;
const CIRCUMFERENCE = 2 * Math.PI * R;

export default function ActiveHirersChart({
  hirers,
  title = "Most active hirers",
}: ActiveHirersChartProps) {
  // Data comes from parent
  const data = hirers && hirers.length > 0 ? hirers : SAMPLE;
  const total = data.reduce((sum, d) => sum + d.count, 0) || 1;

  if (data.length === 0) {
    // Show empty chart
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
        <p className="text-xs text-gray-400 text-center py-8">No data yet.</p>
      </div>
    );
  }

  // Build donut segments using rotation so each starts where previous ends
  let cumulative = 0;
  const segments = data.map((item, i) => {
    const startPct = cumulative / total;
    cumulative += item.count;
    return {
      ...item,
      dashLen: (item.count / total) * CIRCUMFERENCE,
      // Rotate so first segment starts at 12 o'clock (-90deg)
      startAngle: startPct * 360 - 90,
      color: COLORS[i % COLORS.length],
      pct: Math.round((item.count / total) * 100),
    };
  });

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>

      <div className="flex items-center gap-6 flex-wrap">
        {/* SVG donut */}
        <svg
          width="110"
          height="110"
          viewBox="0 0 110 110"
          className="flex-shrink-0"
        >
          {segments.map((seg) => (
            <circle
              key={seg.name}
              cx={CX}
              cy={CY}
              r={R}
              fill="none"
              stroke={seg.color}
              strokeWidth="14"
              strokeDasharray={`${seg.dashLen} ${CIRCUMFERENCE}`}
              strokeDashoffset={0}
              transform={`rotate(${seg.startAngle}, ${CX}, ${CY})`}
            />
          ))}
          {/* Centre total */}
          <text
            x={CX}
            y={CY + 5}
            textAnchor="middle"
            className="fill-gray-700"
            fontSize="13"
            fontWeight="bold"
          >
            {data.length}
          </text>
          <text
            x={CX}
            y={CY + 16}
            textAnchor="middle"
            className="fill-gray-400"
            fontSize="7"
          >
            hirers
          </text>
        </svg>

        {/* Legend */}
        <div className="flex flex-col gap-2 min-w-0">
          {segments.map((seg) => (
            <div key={seg.name} className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-xs text-gray-600 truncate">{seg.name}</span>
              <span className="text-xs text-gray-400 ml-1">{seg.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
