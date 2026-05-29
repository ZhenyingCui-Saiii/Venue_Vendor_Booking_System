import { useMemo, useState } from "react";
import VenueDetailView from "./venue-detail-view";
import SearchBar from "./searchbar";
import LocationFilter from "./location-filter";
import Booking from "./booking-form";
import { Venue } from "@/lib/common-datatypes";
import { geocodeAddress, getDistanceInKm } from "@/lib/location-filter-helpers";
import { Coordinates } from '../lib/common-datatypes';

// Event types hirers can select for suitability check
const EVENT_KEYWORDS = [
  "wedding",
  "birthday",
  "dinner",
  "conference",
  "music",
  "sport",
  "classical music",
  "rock concert",
];

type Suitability = "recommended" | "possible" | "weak";

// Check venue keywords — use description if keywords are missing
function getSuitability(venue: Venue, keyword: string): Suitability {
  const kw = keyword.toLowerCase();

  if (venue.keywords && venue.keywords.length > 0) {
    if (venue.keywords.some((k) => k.toLowerCase() === kw)) return "recommended";
    if (venue.keywords.some((k) => k.toLowerCase().includes(kw) || kw.includes(k.toLowerCase()))) return "possible";
  }

  // Use description if keywords are missing
  const combined = `${venue.name} ${venue.description}`.toLowerCase();
  if (combined.includes(kw)) return "possible";

  return "weak";
}

// Properties of venue list component
interface VenueListProps {
  items: Venue[];
  favouriteVenueIdSet: number[];
  onToggleFavourite: (venueId: number) => void;
  onBook: (
    venueId: number,
    eventName: string,
    numGuests: number,
    startDate: string,
    endDate: string,
    price: number,
  ) => void;
}

// Component to display venues in a list
export default function VenueList({
  items,
  favouriteVenueIdSet,
  onToggleFavourite,
  onBook,
}: VenueListProps) {
  // Selected venue for detail view
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);

  // Selected venue for booking view
  const [bookingVenue, setBookingVenue] = useState<Venue | null>(null);

  // Text inside searchbar to filter venues
  const [searchText, setSearchText] = useState("");

  // Location filter inputs
  const [street, setStreet] = useState("");
  const [suburb, setSuburb] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [stateName, setStateName] = useState("");
  const [rangeKm, setRangeKm] = useState<number>(10);

  // Location filter switch
  const [useLocationFilter, setUseLocationFilter] = useState(false);

  // Selected event keyword for suitability filter
  const [selectedKeyword, setSelectedKeyword] = useState("");

  // Location-based filtered venues
  const [locationFilteredVenues, setLocationFilteredVenues] =
    useState<Venue[]>(items);

  // Filters venues by location
  const applyLocationFilter = async (address: string, range: number) => {
    let result: Venue[] = items;

    if (address.trim() !== "") {
      // get lat/lng from the address user type in
      const center = await geocodeAddress(address);

      // if geocode fail, show nothing
      if (!center) {
        setLocationFilteredVenues([]);
        return;
      }

      // Venues in given range
      const venuesInGivenDistance = await Promise.all(
        result.map(async (venue) => {
          let distance = range + 1;

          // use pre-saved coords if possible, else call API again (should not happen normally)
          let venueCoords: Coordinates | null = {
            latitude: venue.latitude, 
            longitude: venue.longitude
          };

          if (venueCoords === null || venueCoords.latitude === undefined || venueCoords.longitude === undefined) {
             venueCoords = await geocodeAddress(venue.address);
          }

          // skip venue if address is invalid
          if (!venueCoords) {
            return null;
          }

          distance = getDistanceInKm(
            center.latitude!,
            center.longitude!,
            venueCoords.latitude!,
            venueCoords.longitude!,
          );

          // too far away = not included
          return distance <= range ? venue : null;
        }),
      );

      result = venuesInGivenDistance.filter(
        (venue): venue is Venue => venue !== null,
      );
    }

    // Update location filtered venues state
    setLocationFilteredVenues(result);
  };

  // Resets location filter states
  const clearLocationFilter = () => {
    setUseLocationFilter(false);
    setStreet("");
    setSuburb("");
    setPostalCode("");
    setStateName("");
    setRangeKm(10);
    setLocationFilteredVenues(items);
  };

  // Filters venues names and description by given search text
  const filterBySearch = (venues: Venue[], text: string): Venue[] => {
    const query = text.trim().toLowerCase();

    if (query === "") {
      return venues;
    }

    return venues.filter(
      (v) =>
        v.name.toLowerCase().includes(query) ||
        v.description.toLowerCase().includes(query),
    );
  };

  // State for visible venues based on applied/activated filters
  const visibleVenues = useMemo(() => {
    const baseVenues = useLocationFilter ? locationFilteredVenues : items;
    return filterBySearch(baseVenues, searchText);
  }, [useLocationFilter, locationFilteredVenues, items, searchText]);

  return (
    <>
      {/** If venue selected for booking, show booking form with venue */}
      {bookingVenue ? (
        <Booking
          venue={bookingVenue}
          onBack={() => setBookingVenue(null)}
          onSubmit={onBook}
        />
      ) : /** If venue selected for detail view, show detail view of venue */
      selectedVenue ? (
        <VenueDetailView
          venue={selectedVenue}
          renderFavouriteToggle={true}
          isFavourite={favouriteVenueIdSet.includes(selectedVenue.id)}
          renderBookingButton={true}
          onToggleFavourite={() => onToggleFavourite(selectedVenue.id)}
          onBack={() => setSelectedVenue(null)}
          onBook={() => setBookingVenue(selectedVenue)}
        />
      ) : (
        /** Normal state: show filters and venues list */
        <>
          <div className="filters-wrapper">
            {/* Search bar + filter button side by side */}
            <div className="flex items-center gap-2 w-full">
              <div className="flex-1">
                <SearchBar searchText={searchText} onSearch={setSearchText} />
              </div>
              <button
                className="flex items-center gap-2 whitespace-nowrap bg-blue-600 text-white text-sm font-semibold px-4 py-2.5 rounded-full hover:bg-blue-500 transition-colors flex-shrink-0"
                onClick={() => {
                  if (useLocationFilter) {
                    clearLocationFilter();
                  } else {
                    setUseLocationFilter(true);
                  }
                }}
              >
                {useLocationFilter ? (
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                  </svg>
                )}
                {useLocationFilter ? "Clear filter" : "Filter by location"}
              </button>
            </div>
            {/** Location filter */}
            {useLocationFilter ? (
              <LocationFilter
                street={street}
                suburb={suburb}
                postalCode={postalCode}
                state={stateName}
                rangeKm={rangeKm}
                onStreetChange={setStreet}
                onSuburbChange={setSuburb}
                onPostalCodeChange={setPostalCode}
                onStateChange={setStateName}
                onRangeChange={setRangeKm}
                onApplyLocationFilter={applyLocationFilter}
              />
            ) : null}
          </div>
          {/** Keyword selector for event suitability */}
          <div className="flex flex-wrap items-center gap-2 mt-3 mb-1">
            <span className="text-xs text-gray-400">Event type:</span>
            {EVENT_KEYWORDS.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setSelectedKeyword(kw === selectedKeyword ? "" : kw)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  selectedKeyword === kw
                    ? "bg-blue-600 text-white border-blue-600"
                    : "text-gray-500 border-gray-200 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                {kw}
              </button>
            ))}
          </div>

          {/** If no venues found (with given filter(s)), show this text */}
          {visibleVenues.length === 0 ? (
            <p className="italic text-gray-500 text-sm mt-4">
              No suitable venues available.
            </p>
          ) : (
            /** Else show venues list */
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-2 list-none p-0 m-0">
              {visibleVenues.map((item) => {
                // State for toggleFavourite icon rendering
                const isFavourite = favouriteVenueIdSet.includes(item.id);

                return (
                  <li
                    key={item.id}
                    className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden flex flex-col transition-all hover:scale-[1.02] hover:shadow-lg"
                  >
                    {/** Header of venue tile */}
                    <div className="relative">
                      {/** Venue image */}
                      {item.imgUrl ? (
                        <img
                          src={item.imgUrl}
                          alt={item.name}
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

                      {/** Toggle favourite button */}
                      <button
                        title="Toggle as favourite"
                        onClick={() => onToggleFavourite(item.id)}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition shadow-sm border-0"
                      >
                        {isFavourite ? (
                          <svg
                            className="w-4 h-4 text-yellow-400"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        ) : (
                          <svg
                            className="w-4 h-4 text-gray-400"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        )}
                      </button>
                    </div>

                    {/** General venue info */}
                    <div className="p-3 sm:p-4 flex flex-col flex-1 min-w-0">
                      {/** Name */}
                      <h2
                        className="text-sm sm:text-base font-bold text-gray-900 mb-1 leading-snug line-clamp-2"
                        style={{
                          fontSize: undefined,
                          fontWeight: undefined,
                          justifyContent: undefined,
                        }}
                      >
                        {item.name}
                      </h2>

                      {/** Show simple match result when a keyword is selected */}
                      {selectedKeyword && (() => {
                        const s = getSuitability(item, selectedKeyword);
                        if (s === "recommended") return (
                          <span className="inline-block text-[10px] font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-2 py-0.5 mb-2">
                            ★ Recommended
                          </span>
                        );
                        if (s === "possible") return (
                          <span className="inline-block text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 mb-2">
                            ~ Possible match
                          </span>
                        );
                        return (
                          <span className="inline-block text-[10px] font-semibold text-gray-400 bg-gray-50 border border-gray-200 rounded-full px-2 py-0.5 mb-2">
                            Not a strong match
                          </span>
                        );
                      })()}

                      {/** Address */}
                      <div className="flex items-start gap-1.5 text-xs text-gray-400 mb-3 min-w-0">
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
                        <span className="min-w-0 break-words">
                          {item.address}
                        </span>
                      </div>

                      {/** Other info */}
                      <div className="space-y-1.5 mb-3 flex-1">
                        {/** Capacity */}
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
                          <span>{item.capacity} persons</span>
                        </div>

                        {/** Price */}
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
                          <span>${item.pricePerHour} AUD per hour</span>
                        </div>

                        {/** Description */}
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
                            {item.description}
                          </span>
                        </div>
                      </div>

                      {/** Buttons for detail view and booking */}
                      <div className="flex gap-2 mt-auto">
                        {/** Detail view button */}
                        <button
                          name="detail-view-btn"
                          onClick={() => setSelectedVenue(item)}
                          className="flex-1 border border-gray-200 text-gray-600 text-xs sm:text-sm font-medium py-1.5 sm:py-2 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors"
                          style={{
                            borderRadius: undefined,
                            backgroundColor: undefined,
                            marginTop: undefined,
                            padding: undefined,
                          }}
                        >
                          Details
                        </button>
                        {/** Booking button */}
                        <button
                          name="book-btn"
                          onClick={() => setBookingVenue(item)}
                          className="flex-1 bg-blue-600 text-white text-xs sm:text-sm font-semibold py-1.5 sm:py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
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
          )}
        </>
      )}
    </>
  );
}
