import { Booking } from "../entities/Booking";
import { VendorComment } from "../entities/VendorComment";
import { toSafeUser } from "./user.util";
import { toSafeVenue } from "./venue.util";

export function toSafeBooking(booking: Booking) {
  return {
    id: booking.id,
    hirer: toSafeUser(booking.hirer),
    venue: toSafeVenue(booking.venue),
    vendor: toSafeUser(booking.vendor),
    eventName: booking.eventName,
    numGuests: booking.numGuests,
    startAt: booking.startAt,
    endAt: booking.endAt,
    hirerNote: booking.hirerNote,
    totalPrice: booking.totalPrice,
    status: booking.status,
    cancelledAt: booking.cancelledAt,
    statusChangedAt: booking.statusChangedAt,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
    vendorComment: booking.vendorComment
      ? toSafeVendorComment(booking.vendorComment, booking.id)
      : null,
  };
}

// Calculates price of booking based on given startDate and endDate
// Returns price or 0 if no valid dates have been given
export function calculatePrice(
  pricePerHour: number,
  startDate: Date,
  endDate: Date,
): number {
  if (!startDate || !endDate) {
    console.error("No valid dates given");
    return 0;
  }

  const diffMs = endDate.getTime() - startDate.getTime();

  if (diffMs <= 0) {
    console.error("Start and end date must not be exactly the same");
    return 0;
  }

  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));

  return diffHours * pricePerHour;
}

export function toSafeVendorComment(
  vendorComment: VendorComment,
  bookingId?: number,
) {
  return {
    id: vendorComment.id,
    bookingId: vendorComment.booking?.id ?? bookingId,
    text: vendorComment.text,
    createdAt: vendorComment.createdAt,
    updatedAt: vendorComment.updatedAt,
  };
}

// Constant to define late booking cancellation
export const LATE_BOOKING_CANCELLATION = 14;
