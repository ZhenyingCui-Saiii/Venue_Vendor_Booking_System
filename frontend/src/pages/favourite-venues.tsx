import FavouriteVenuesList from "@/components/favourite-venues-list";
import { Venue } from "@/lib/common-datatypes";

// Properties of favourite venues page of hirer dashboard
export interface FavouriteVenuesProps {
  venues?: Venue[];
  onRemoveClick?: (venueId: number) => void;
  onReorder?: (venues: Venue[]) => void;
  onBook?: (
    venueId: number,
    eventName: string,
    numGuests: number,
    startDate: string,
    endDate: string,
    hirerNote: string,
    price: number,
  ) => void;
}

// Favourite venues page/component for hirers
export default function FavouriteVenues({
  venues = [],
  onRemoveClick = () => {},
  onReorder = () => {},
  onBook = () => {},
}: FavouriteVenuesProps) {
  return (
    <div className="w-full items-center min-h-screen flex flex-col p-4">
      <div className="w-full grid flex-col gap-6 text-center sm:items-start sm:text-left">
        {/** Description of tab */}
        <p className="text-sm text-gray-700 mb-2">
          Drag your faovurite venues around to reorder them and choose which one
          you want to book for your next event.
        </p>

        {/** Favourite venues list */}
        <FavouriteVenuesList
          favVenues={venues}
          onRemoveClick={onRemoveClick}
          onReorder={onReorder}
          onSubmitBooking={onBook}
        />
      </div>
    </div>
  );
}
