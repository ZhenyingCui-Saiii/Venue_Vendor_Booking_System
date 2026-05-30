// Chart only — visual layer, logic stays in parent

export interface VenueBookingBarItem {
  name: string;
  count: number;
}

interface VenueBookingBarChartProps {
  venues?: VenueBookingBarItem[];
  title?: string;
}

// Simple fallback for UI preview
const SAMPLE: VenueBookingBarItem[] = [
  { name: "Venue A", count: 12 },
  { name: "Venue B", count: 8 },
  { name: "Venue C", count: 15 },
  { name: "Venue D", count: 5 },
  { name: "Venue E", count: 10 },
];

export default function VenueBookingBarChart({
  venues,
  title = "Bookings per venue",
}: VenueBookingBarChartProps) {
  // Data comes from parent
  const data = venues && venues.length > 0 ? venues : SAMPLE;
  const max = Math.max(...data.map((d) => d.count), 1);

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
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>

      {/* Bar chart */}
      <div className="flex items-end gap-2 h-36">
        {data.map((item) => (
          <div
            key={item.name}
            className="flex flex-col items-center flex-1 h-full gap-1"
          >
            <span className="text-[10px] text-gray-500 font-medium">
              {item.count}
            </span>
            <div className="w-full flex-1 flex items-end">
              <div
                className="w-full bg-blue-500 rounded-t-md transition-all"
                style={{ height: `${(item.count / max) * 100}%` }}
              />
            </div>
            <span
              className="text-[10px] text-gray-400 text-center truncate w-full"
              title={item.name}
            >
              {item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
