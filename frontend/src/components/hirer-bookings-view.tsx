import { useState } from "react";
import VenueDetailView from "./venue-detail-view";
//import EditBooking from "./booking-edit-form";
import { getBookingStatusHeader } from "../lib/booking-helpers";
import { Booking, BookingStatus, Venue } from "@/lib/common-datatypes";

// Properties of HirerBookingsView component
interface HirerBookingsViewProps {
  bookings: Booking[] | null;
  venues: Venue[];
  onCancelBooking: (bookingId: number) => void;
}

// Component to display bookings on hirer dashboard
export default function HirerBookingsView({
  bookings,
  venues,
  onCancelBooking,
}: HirerBookingsViewProps) {
  // State to switch between display of detail view of venue of a booking, and bookings list
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);

  // State for booking cancellation confirmation
  const [cancelConfirmId, setCancelConfirmId] = useState<number | null>(null);

  // Show empty state
  if (bookings === null || bookings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-gray-400 text-sm font-medium">No bookings yet.</p>
        <p className="text-gray-300 text-xs mt-1">
          Browse venues and submit a booking request to get started.
        </p>
      </div>
    );
  }

  // Return booking view
  return (
    <div className="w-full max-w-5xl flex flex-col gap-6 text-center sm:items-start sm:text-left">
      <>
        {
          /*editBooking ? (
                    <EditBooking
                        booking={editBooking}
                        onBack={() => setEditBooking(null)}
                    />
                ) : */
          /** Display venue of given booking if selected for detail view */
          selectedVenue ? (
            <VenueDetailView
              venue={selectedVenue}
              renderFavouriteToggle={false}
              isFavourite={false}
              renderBookingButton={false}
              onToggleFavourite={() => {}}
              onBack={() => setSelectedVenue(null)}
            />
          ) : (
            /** Else show bookings in list */
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-2 list-none p-0 m-0 w-full">
              {bookings.map((booking) => {
                // Get venue by id stored in booking type
                const venue = venues.filter(
                  (venue) => venue.id === booking.venueId,
                )[0];

                // Check if booking is already cancelled
                const isCancelled =
                  booking.status === "cancelled" ||
                  booking.status === "cancelled_late";

                // State for display of cancel button
                const canCancel =
                  !isCancelled && booking.status !== "declined";

                // Booking display
                return (
                  <li
                    key={booking.id}
                    className={`bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden flex flex-col transition-all hover:scale-[1.02] hover:shadow-lg ${isCancelled ? "opacity-60 grayscale-[30%]" : ""}`}
                  >
                    {/** Header image of venue */}
                    {venue.imageUrl ? (
                      <img
                        src={venue.imageUrl}
                        alt={venue.name}
                        className="w-full object-cover mt-0"
                        style={{ height: "160px" }}
                      />
                    ) : (
                      <div
                        className="w-full bg-gray-100 flex items-center justify-center text-gray-400 text-xs"
                        style={{ height: "160px" }}
                      >
                        No image
                      </div>
                    )}

                    {/** Booking info */}
                    <div className="p-4 flex flex-col flex-1">
                      {/** Status display */}
                      <div className="mb-3 text-sm font-semibold">
                        {getBookingStatusHeader(booking.status)}
                      </div>

                      {/** Venue info */}
                      <h2 className="text-base font-bold text-gray-900 mb-0.5 leading-snug">
                        {venue.name}
                      </h2>
                      <div className="flex items-start gap-1.5 text-xs text-gray-400 mb-3">
                        <svg
                          className="w-3.5 h-3.5 flex-shrink-0 mt-0.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span>{venue.address}</span>
                      </div>

                      {/** Actual booking info */}
                      <div className="space-y-1.5 mb-4 flex-1">
                        {/** Timespan */}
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
                          {/* Fix mobile layout — shorter date format */}
                          <span className="break-words">
                            {new Date(booking.startAt).toLocaleDateString()} →{" "}
                            {new Date(booking.endAt).toLocaleDateString()}
                          </span>
                        </div>

                        {/** Event name */}
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <svg
                            className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
                            <line x1="7" y1="7" x2="7.01" y2="7" />
                          </svg>
                          <span>{booking.eventName}</span>
                        </div>

                        {/** Number of expected guests */}
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <svg
                            className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                          </svg>
                          <span>{booking.numGuests} guests</span>
                        </div>

                        {/** Price display */}
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <svg
                            className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <line x1="12" y1="1" x2="12" y2="23" />
                            <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                          </svg>
                          <span className="font-semibold text-blue-600">
                            ${booking.totalPrice} AUD
                          </span>
                        </div>
                      </div>

                      {/** Show cancel confirmation dialog if booking has been selected for cancellation */}
                      {cancelConfirmId === booking.id ? (
                        <div className="mt-auto pt-3 border-t border-gray-100">
                          <p className="text-xs text-gray-500 mb-2">
                            Are you sure you want to cancel this booking?
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                onCancelBooking(booking.id);
                                setCancelConfirmId(null);
                              }}
                              className="flex-1 bg-red-500 text-white text-xs font-semibold py-1.5 rounded-lg hover:bg-red-600 transition-colors"
                            >
                              Yes, cancel
                            </button>
                            <button
                              onClick={() => setCancelConfirmId(null)}
                              className="flex-1 border border-gray-200 text-gray-500 text-xs font-medium py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                              Keep booking
                            </button>
                          </div>
                        </div>
                      ) : (
                        /** Else show detail view button and possibly cancellation button if booking is neither cancelled nor declined */
                        <div className="flex gap-2 mt-auto">
                          <button
                            name="show-details-btn"
                            onClick={() => setSelectedVenue(venue)}
                            className="flex-1 border border-gray-200 text-gray-600 text-sm font-medium py-2 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors"
                          >
                            View venue
                          </button>
                          {canCancel && (
                            <button
                              onClick={() => setCancelConfirmId(booking.id)}
                              className="flex-1 border border-red-300 text-red-500 text-sm font-medium py-2 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        }
      </>
    </div>
  );
}
