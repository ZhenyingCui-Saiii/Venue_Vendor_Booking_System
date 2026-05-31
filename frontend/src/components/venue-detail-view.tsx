import { Venue } from "@/lib/common-datatypes";

// Properties of detail view of venue
interface VenueDetailViewProps {
  venue: Venue;
  onBack: () => void;
  renderFavouriteToggle?: boolean;
  isFavourite?: boolean;
  renderBookingButton?: boolean;
  onToggleFavourite?: (venueId: number) => void;
  onBook?: () => void;
}

// Venue detail view component
export default function VenueDetailView({
  venue,
  renderFavouriteToggle,
  isFavourite,
  renderBookingButton,
  onToggleFavourite,
  onBook,
  onBack,
}: VenueDetailViewProps) {
  return (
    <div className="w-full flex flex-col gap-4">
      {/** Go back button disabling detail view */}
      <button
        onClick={() => onBack()}
        className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors w-fit px-3 py-1.5 rounded-lg hover:bg-gray-100"
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Go back
      </button>

      {/** Venue details */}
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        {/** Header image */}
        {venue.imageUrl ? (
          <img
            src={venue.imageUrl}
            alt={venue.name}
            className="w-full object-cover mt-0"
            style={{ height: "280px" }}
          />
        ) : (
          <div
            className="w-full bg-gray-100 flex items-center justify-center text-gray-400 text-sm"
            style={{ height: "280px" }}
          >
            No image available
          </div>
        )}

        {/** Info */}
        <div className="p-6">
          <div className="flex items-start justify-between gap-3 mb-1">
            {/** Venue name */}
            <h2
              className="text-xl font-bold text-gray-900 leading-snug"
              style={{
                fontSize: undefined,
                fontWeight: undefined,
                justifyContent: undefined,
              }}
            >
              {venue.name}
            </h2>
            {/** Toggle favourite button (which can be toggled via properties) */}
            {renderFavouriteToggle && (
              <button
                onClick={() => onToggleFavourite?.(venue.id)}
                className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors border-0"
                title="Toggle favourite"
              >
                {isFavourite ? (
                  <svg
                    className="w-5 h-5 text-yellow-400"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5 text-gray-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                )}
              </button>
            )}
          </div>

          {/** Address */}
          <div className="flex items-start gap-1.5 text-sm text-gray-400 mb-5">
            <svg
              className="w-4 h-4 flex-shrink-0 mt-0.5"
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

          {/** Other info */}
          <div className="space-y-2.5 mb-6">
            {/** Capacity */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <svg
                className="w-4 h-4 text-gray-400 flex-shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
              </svg>
              <span>{venue.capacity} persons</span>
            </div>
            {/** Price */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <svg
                className="w-4 h-4 text-gray-400 flex-shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
              </svg>
              <span>${venue.pricePerHour} AUD per hour</span>
            </div>
            {/** Description */}
            <div className="flex items-start gap-2 text-sm text-gray-600">
              <svg
                className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span className="leading-relaxed">{venue.description}</span>
            </div>
          </div>

          {/** Booking button which can be toggled via properties */}
          {renderBookingButton && (
            <button
              name="book-btn"
              onClick={onBook}
              className="bg-blue-600 text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Book this venue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
