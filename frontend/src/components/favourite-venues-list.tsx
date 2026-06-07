import { useRef, useState } from "react";
import VenueDetailView from "./venue-detail-view";
import Booking from "./booking-form";
import { Venue } from "@/lib/common-datatypes";

// Properties of favourite venues list component
interface FavouriteVenuesListProps {
  favVenues: Venue[];
  onRemoveClick: (id: Venue["id"]) => void;
  onReorder: (reorderedItems: Venue[]) => void;
  onSubmitBooking: (
    venueId: number,
    eventName: string,
    numGuests: number,
    startDate: string,
    endDate: string,
    hirerNote: string,
    price: number,
  ) => void;
}

// Favourite venues list component
export default function FavouriteVenuesList({
  favVenues,
  onRemoveClick,
  onReorder,
  onSubmitBooking,
}: FavouriteVenuesListProps) {
  // Drag and drop states and handlers
  const draggedIndex = useRef<number | null>(null);

  const handleDragStart = (index: number) => {
    draggedIndex.current = index;
  };

  const handleDragOver = (e: React.DragEvent<HTMLLIElement>) => {
    e.preventDefault();
  };

  const handleDrop = (dropIndex: number) => {
    if (draggedIndex.current === null || draggedIndex.current === dropIndex) {
      draggedIndex.current = null;
      return;
    }

    const reorderedItems = [...favVenues];
    const [draggedItem] = reorderedItems.splice(draggedIndex.current, 1);
    reorderedItems.splice(dropIndex, 0, draggedItem);

    onReorder(reorderedItems);
    draggedIndex.current = null;
  };

  const handleDragEnd = () => {
    draggedIndex.current = null;
  };

  // States for display switch (list view, detail view, booking view)
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [bookingVenue, setBookingVenue] = useState<Venue | null>(null);

  return (
    <>
      {/** Show booking form if booking button has been clicked on one of the venues */}
      {bookingVenue ? (
        <Booking
          venue={bookingVenue}
          onBack={() => setBookingVenue(null)}
          onSubmit={onSubmitBooking}
        />
      ) : /** Show detail view of venue without toggle favourite icon because we are in the favourites list.
       *  Venue can be removed from favourites in the list but not in the detail view.
       */
      selectedVenue ? (
        <VenueDetailView
          venue={selectedVenue}
          renderFavouriteToggle={false}
          isFavourite={true}
          renderBookingButton={true}
          onToggleFavourite={() => onRemoveClick(selectedVenue.id)}
          onBack={() => setSelectedVenue(null)}
          onBook={() => setBookingVenue(selectedVenue)}
        />
      ) : /** If no venue has been added to favourites yet, show this text */
      favVenues.length === 0 ? (
        <p className="italic text-gray-600">
          No venues added to favourites yet.
        </p>
      ) : (
        /** If no venue has been selected for booking or detail view, show favourites list */
        <>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-2 list-none p-0 m-0">
            {/** Favourite venue display including drag handling for reordering/ranking */}
            {favVenues.map((favVen, index) => {
              return (
                <li
                  key={favVen.id}
                  className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden flex flex-col transition-all hover:scale-[1.02] hover:shadow-lg"
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(index)}
                  onDragEnd={handleDragEnd}
                >
                  {/** Header venue image with toggle icon/button */}
                  <div className="relative">
                    {favVen.imageUrl ? (
                      <img
                        src={favVen.imageUrl}
                        alt={favVen.name}
                        className="w-full object-cover mt-0"
                        style={{ height: "180px" }}
                      />
                    ) : (
                      <div
                        className="w-full bg-gray-100 flex items-center justify-center text-gray-400 text-xs"
                        style={{ height: "180px" }}
                      >
                        No image available
                      </div>
                    )}

                    <span
                      className="drag-handle absolute top-2 left-2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm cursor-grab"
                      title="Drag to reorder"
                    >
                      <svg
                        className="w-4 h-4 text-gray-500"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="8" y1="6" x2="16" y2="6" />
                        <line x1="8" y1="12" x2="16" y2="12" />
                        <line x1="8" y1="18" x2="16" y2="18" />
                      </svg>
                    </span>

                    {/** Toggle favourite button */}
                    <button
                      title="Remove from favourites"
                      onClick={() => onRemoveClick(favVen.id)}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition shadow-sm border-0"
                    >
                      <svg
                        className="w-4 h-4 text-red-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>

                  {/** Venue info display */}
                  <div className="p-4 flex flex-col flex-1">
                    <h2
                      className="text-base font-bold text-gray-900 mb-1 leading-snug"
                      style={{
                        fontSize: undefined,
                        fontWeight: undefined,
                        justifyContent: undefined,
                      }}
                    >
                      {favVen.name}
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
                      <span>{favVen.address}</span>
                    </div>

                    <div className="space-y-1.5 mb-4 flex-1">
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
                        <span>{favVen.capacity} persons</span>
                      </div>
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
                        <span>${favVen.pricePerHour} AUD per hour</span>
                      </div>
                      <div className="flex items-start gap-1.5 text-xs text-gray-500">
                        <svg
                          className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5"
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
                        <span className="line-clamp-2 leading-relaxed">
                          {favVen.description}
                        </span>
                      </div>
                    </div>

                    {/** Detail view and booking button to switch venue display */}
                    <div className="flex gap-2 mt-auto">
                      <button
                        name="detail-view-btn"
                        onClick={() => setSelectedVenue(favVen)}
                        className="flex-1 border border-gray-200 text-gray-600 text-sm font-medium py-2 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors"
                        style={{
                          borderRadius: undefined,
                          backgroundColor: undefined,
                          marginTop: undefined,
                          padding: undefined,
                        }}
                      >
                        Details
                      </button>
                      <button
                        name="book-btn"
                        onClick={() => setBookingVenue(favVen)}
                        className="flex-1 bg-blue-600 text-white text-sm font-semibold py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                        style={{
                          borderRadius: undefined,
                          backgroundColor: undefined,
                          marginTop: undefined,
                          padding: undefined,
                        }}
                      >
                        Book
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
