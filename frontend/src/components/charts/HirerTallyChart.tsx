// Chart only — data comes from parent

export interface HirerTallyItem {
  name: string;
  total: number;
  successful: number;
}

interface HirerTallyChartProps {
  hirers?: HirerTallyItem[];
  title?: string;
}

// Simple fallback
const SAMPLE: HirerTallyItem[] = [
  { name: "Alice", total: 8, successful: 5 },
  { name: "Bob", total: 6, successful: 3 },
  { name: "Carol", total: 10, successful: 9 },
  { name: "Dave", total: 4, successful: 2 },
];

export default function HirerTallyChart({
  hirers,
  title = "Hirer tally",
}: HirerTallyChartProps) {
  // Data comes from parent
  const data = hirers && hirers.length > 0 ? hirers : SAMPLE;
  const max = Math.max(...data.map((d) => d.total), 1);

  if (data.length === 0) {
    // Show empty chart
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
        <p className="text-xs text-gray-400 text-center py-8">No data yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>

      {/* Legend */}
      <div className="flex gap-4 mb-4">
        <span className="flex items-center gap-1.5 text-xs text-gray-400">
          <span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" />
          Total
        </span>
        <span className="flex items-center gap-1.5 text-xs text-gray-400">
          <span className="w-3 h-3 rounded-sm bg-green-400 inline-block" />
          Successful
        </span>
      </div>

      {/* Stacked bars */}
      <div className="flex flex-col gap-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-3">
            <span className="text-xs text-gray-600 w-14 flex-shrink-0 truncate">
              {item.name}
            </span>

            <div className="flex-1 flex flex-col gap-1">
              {/* Total bar */}
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${(item.total / max) * 100}%` }}
                />
              </div>
              {/* Successful bar */}
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-400 rounded-full transition-all"
                  style={{ width: `${(item.successful / max) * 100}%` }}
                />
              </div>
            </div>

            <span className="text-xs text-gray-400 w-6 text-right flex-shrink-0">
              {item.total}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
