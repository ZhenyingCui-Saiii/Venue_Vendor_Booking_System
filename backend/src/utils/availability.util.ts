import { BlockedTimeslot } from "../entities/BlockedTimeslot";
import { Booking } from "../entities/Booking";

export function getUnavailableVenueTimeslots(
  blockedTimeslots: BlockedTimeslot[],
  confirmedBookings: Booking[],
) {
  const unavailableTimeslots = [
    ...blockedTimeslots.map((timeslot) => ({
      startAt: timeslot.startAt,
      endAt: timeslot.endAt,
      source: "blocked" as const,
    })),
    ...confirmedBookings.map((booking) => ({
      startAt: booking.startAt,
      endAt: booking.endAt,
      source: "confirmed_booking" as const,
    })),
  ].sort((a, b) => a.startAt.getTime() - b.startAt.getTime());

  return unavailableTimeslots;
}
