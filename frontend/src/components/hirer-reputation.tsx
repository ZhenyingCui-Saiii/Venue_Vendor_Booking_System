import HirerBookingsView from "./hirer-bookings-view";
import { Booking, VendorComment, Venue } from "@/lib/common-datatypes";

// Properties of reputation view component for hirers
interface HirerReputationViewProps {
  venues: Venue[];
  bookings: Booking[];
  onCancelBooking: (bookingId: number) => void;
  vendorComments: VendorComment[];
  reputationScore: number;
}

// Component to display hirer's reputation
export default function HirerReputationView({
  venues,
  bookings,
  onCancelBooking,
  vendorComments,
  reputationScore,
}: HirerReputationViewProps) {
  return (
    <div>
      {/** Description of tab */}
      <p className="text-sm text-gray-700 mb-2">
        View your past bookings, reviews from vendors and your overall
        reputation.
      </p>

      {/** Main */}
      <div className="reputation-section">
        {/** Reputation score display */}
        <h2 className="text-base font-semibold text-gray-800 mb-6">
          Your overall reputation score is {reputationScore}%!
        </h2>

        {/** Tile list of vendor reviews */}
        {vendorComments ? (
          <>
            <h2 className="text-gray-600">Reviews from vendors</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-2 list-none p-0 m-0">
              {vendorComments.map((comment) => {
                return (
                  <li
                    key={comment.id}
                    className="tile bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden flex flex-col transition-all hover:scale-[1.02] hover:shadow-lg"
                  >
                    <div className="space-y-1.5 mb-4 flex-1">
                      <div className="flex items-start gap-1.5 text-xs text-gray-500">
                        <svg
                          className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span>
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <svg
                          className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />{" "}
                        </svg>
                        <span>{comment.text}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="italic text-gray-600">No comments from vendors yet.</p>
        )}
      </div>

      {/** Display of bookings */}
      <div className="reputation-section">
        <h2 className="text-gray-600">Bookings</h2>

        <HirerBookingsView
          bookings={bookings ? bookings : []}
          venues={venues}
          onCancelBooking={onCancelBooking}
        />
      </div>
    </div>
  );
}
