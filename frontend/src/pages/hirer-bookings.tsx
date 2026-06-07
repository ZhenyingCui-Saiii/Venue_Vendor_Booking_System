import HirerBookingsView from "@/components/hirer-bookings-view";
import { ApiHirerBooking } from "@/lib/api/booking-api";
import { Venue } from "@/lib/common-datatypes";

// Properties for bookings page/component for hirers
interface BookingsProps {
  bookings?: ApiHirerBooking[];
  venues?: Venue[];
  onCancelBooking?: (bookingId: number) => void;
}

// Bookings page/component for hirers
export default function Bookings({
  bookings = [],
  venues = [],
  onCancelBooking = () => {},
}: BookingsProps) {
  return (
    <div className="w-full items-center min-h-screen flex flex-col p-4">
      <div className="w-full grid flex-col gap-6 text-center sm:items-start sm:text-left">
        {/** Description of tab */}
        <p className="text-sm text-gray-700 mb-2">
          Scroll through your bookings and check their current status.
        </p>

        {/** Bookings list */}
        <HirerBookingsView
          bookings={bookings}
          venues={venues}
          onCancelBooking={onCancelBooking}
        />
      </div>
    </div>
  );
}
