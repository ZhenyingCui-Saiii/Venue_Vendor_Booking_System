import { ApiHirerBooking } from "@/lib/api/booking-api";
import HirerBookingsView from "./hirer-bookings-view";
import { Venue } from "@/lib/common-datatypes";
import { UserReputationResponse } from "@/lib/api/user-api";

// Properties of reputation view component for hirers
interface HirerReputationViewProps {
  venues: Venue[];
  bookings: ApiHirerBooking[];
  onCancelBooking: (bookingId: number) => void;
  complianceScore: number;
  reputation: UserReputationResponse | null;
  reputationLoaded: boolean;
  reputationFetchLoading: boolean;
}

// Component to display hirer's reputation
export default function HirerReputationView({
  venues,
  bookings,
  onCancelBooking,
  reputation,
  reputationLoaded,
  reputationFetchLoading,
  complianceScore,
}: HirerReputationViewProps) {
  const ratedBookings = reputation?.completedPastBookings.filter((booking) => booking.rating) ?? [];

  return (
    <div className="flex flex-col gap-8">
      {/** Description */}
      <p className="text-sm text-gray-500">
        View your past bookings, vendor reviews, and overall reputation.
      </p>

      {/** Compliance score */}
      <div className="bg-white rounded-xl border border-gray-100 px-6 py-5">
        <p className="text-xs text-gray-400 mb-1">Compliance score</p>
        <p className="text-3xl font-bold text-blue-600">{complianceScore}%</p>
      </div>

      {/** Vendor reviews / hirer ratings */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">
          Reviews from vendors
        </h2>
        {/* Show empty state */}
        {reputationFetchLoading && !reputationLoaded ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-xl border border-gray-100">
            <p className="text-gray-400 text-sm font-medium">Loading reviews...</p>
          </div>
        ) : ratedBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-xl border border-gray-100">
            <p className="text-gray-400 text-sm font-medium">No reviews yet.</p>
            <p className="text-gray-300 text-xs mt-1">
              Reviews appear after vendors rate completed bookings.
            </p>
          </div>
        ) : (
          <>
            {/** Average rating */}
            <p className="text-3xl font-bold text-blue-600">
              {reputation?.averageRating == null
                ? "No rating yet"
                : `${reputation.averageRating.toFixed(1)}/5`}
            </p>
            {/** List all ratings */}
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 list-none p-0 m-0">
              {(ratedBookings.map((booking) =>            
                <li
                  key={booking.rating!.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <svg
                      className="w-3.5 h-3.5 flex-shrink-0"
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
                    {new Date(booking.rating!.createdAt).toLocaleDateString()}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {booking.rating!.rating}/5
                    {booking.rating!.comment ? `: ${booking.rating!.comment}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/** Booking history */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3">
          Booking history
        </h2>
        <HirerBookingsView
          bookings={bookings ?? []}
          venues={venues}
          onCancelBooking={onCancelBooking}
        />
      </div>
    </div>
  );
}
